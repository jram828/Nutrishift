// Server/services/ilpOptimizer.js
import glpk from 'glpk.js';

export async function buildAndSolveILP({ store, week, employees, shiftTemplates, availability }) {
  const GLPK = await glpk();

  // Indexación
  const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const vars = [];
  const varIndex = new Map(); // key: `${e.id}-${st.id}-${d}`

  // Crear variables binarias x[e,s,d]
  employees.forEach(e => {
    shiftTemplates.forEach(st => {
      days.forEach(d => {
        const name = `x_${e.id}_${st.id}_${d}`;
        vars.push({ name, type: GLPK.GLP_BV, lb: 0, ub: 1 });
        varIndex.set(`${e.id}-${st.id}-${d}`, name);
      });
    });
  });

  const constraints = [];

  // Cobertura mínima por turno por día
  days.forEach(d => {
    shiftTemplates.forEach(st => {
      const expr = [];
      employees.forEach(e => {
        const v = varIndex.get(`${e.id}-${st.id}-${d}`);
        expr.push({ name: v, coef: 1 });
      });
      constraints.push({
        name: `coverage_${st.id}_${d}`,
        vars: expr,
        lb: store.minStaffPerShift,
        ub: Number.POSITIVE_INFINITY,
      });
    });
  });

  // Roles requeridos
  days.forEach(d => {
    shiftTemplates.forEach(st => {
      const req = st.requiredRoles || {};
      Object.entries(req).forEach(([role, count]) => {
        const expr = [];
        employees.filter(e => e.role === role).forEach(e => {
          const v = varIndex.get(`${e.id}-${st.id}-${d}`);
          expr.push({ name: v, coef: 1 });
        });
        constraints.push({
          name: `role_${role}_${st.id}_${d}`,
          vars: expr,
          lb: count,
          ub: Number.POSITIVE_INFINITY,
        });
      });
    });
  });

  // Disponibilidad
  days.forEach(d => {
    employees.forEach(e => {
      shiftTemplates.forEach(st => {
        const isAvailable = (availability[e.id]?.[d] || []).includes(st.name);
        if (!isAvailable) {
          const v = varIndex.get(`${e.id}-${st.id}-${d}`);
          constraints.push({ name: `availability_${v}`, vars: [{ name: v, coef: 1 }], lb: 0, ub: 0 });
        }
      });
    });
  });

  // Máximo un turno por día por empleado
  days.forEach(d => {
    employees.forEach(e => {
      const expr = [];
      shiftTemplates.forEach(st => {
        const v = varIndex.get(`${e.id}-${st.id}-${d}`);
        expr.push({ name: v, coef: 1 });
      });
      constraints.push({
        name: `one_shift_per_day_${e.id}_${d}`,
        vars: expr,
        lb: 0,
        ub: 1,
      });
    });
  });

  // Vendedor fijo (si aplica)
  if (store.requiresFixedSeller) {
    days.forEach(d => {
      shiftTemplates.forEach(st => {
        const expr = [];
        employees.filter(e => e.isFixedSeller).forEach(e => {
          const v = varIndex.get(`${e.id}-${st.id}_${d}`);
          expr.push({ name: v, coef: 1 });
        });
        constraints.push({
          name: `fixed_seller_${st.id}_${d}`,
          vars: expr,
          lb: 1,
          ub: Number.POSITIVE_INFINITY,
        });
      });
    });
  }

  // Horas semanales por empleado
  employees.forEach(e => {
    const expr = [];
    days.forEach(d => {
      shiftTemplates.forEach(st => {
        const v = varIndex.get(`${e.id}-${st.id}-${d}`);
        expr.push({ name: v, coef: st.hours });
      });
    });
    constraints.push({
      name: `min_hours_${e.id}`,
      vars: expr,
      lb: e.minWeeklyHours,
      ub: Number.POSITIVE_INFINITY,
    });
    constraints.push({
      name: `max_hours_${e.id}`,
      vars: expr,
      lb: 0,
      ub: e.maxWeeklyHours,
    });
  });

  // Objetivo: minimizar desbalance de horas + penalizaciones suaves
  const objective = vars.map(v => ({ name: v.name, coef: 0 })); // base 0: puro factible
  // Ejemplo: preferencia de AM para algunos empleados
  // objective.push({ name: varIndex.get(`${empId}-${amShiftId}-Mon`), coef: -0.1 });

  const lp = {
    name: `schedule_store_${store.id}_${week}`,
    objective: { direction: GLPK.GLP_MIN, name: 'obj', vars: objective },
    subjectTo: constraints,
    bounds: vars.map(v => ({ name: v.name, type: GLPK.GLP_DB, lb: v.lb, ub: v.ub })),
    binaries: vars.map(v => v.name),
  };

  const result = GLPK.solve(lp, { msgLevel: GLPK.GLP_MSG_OFF });
  return result;
}