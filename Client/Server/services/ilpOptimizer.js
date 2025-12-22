// Server/services/ilpOptimizer.js
import glpk from "glpk.js";

export async function buildAndSolveILP({
  store,
  week,
  employees,
  shiftTemplates,
  availability,
}) {
  console.log(
    "Building ILP model for store:",
    store.id,
    "week:",
    week,
    "employees:",
    employees.length,
    "shiftTemplates:",
    shiftTemplates.length
  );
  console.log(
    "Availability sample:",
    availability ? Object.entries(availability).slice(0, 2) : "none"
  );
  const GLPK = await glpk();

  // Validación inicial
  if (
    !store ||
    !Array.isArray(employees) ||
    employees.length === 0 ||
    !Array.isArray(shiftTemplates) ||
    shiftTemplates.length === 0
  ) {
    throw new Error(
      "Datos insuficientes: store, employees o shiftTemplates vacíos"
    );
  }

  // Indexación
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const varNames = []; // nombres de variables como strings
  const varIndex = new Map(); // key: `${e.id}-${st.id}-${d}` → nombre de variable

  // Crear variables binarias x[e,s,d]
  employees.forEach((e) => {
    shiftTemplates.forEach((st) => {
      days.forEach((d) => {
        const key = `${e.id}-${String(st.id)}-${d}`;
        const name = `x_${e.id}_${st.id}_${d}`;
        varIndex.set(key, name);
        varNames.push(name);
      });
    });
  });

  const constraints = [];

  // Cobertura mínima por turno por día: sum(x) >= minStaffPerShift
  days.forEach((d) => {
    shiftTemplates.forEach((st) => {
      const expr = [];
      employees.forEach((e) => {
        const v = varIndex.get(`${e.id}-${String(st.id)}-${d}`);
        if (v) expr.push({ name: v, coef: 1 });
      });
      if (expr.length > 0) {
        constraints.push({
          name: `coverage_${st.id}_${d}`,
          vars: expr,
          bnds: { type: GLPK.GLP_LO, lb: store.minStaffPerShift ?? 0, ub: 0 },
        });
      }
    });
  });

  // Roles requeridos: sum(x role) >= count
  days.forEach((d) => {
    shiftTemplates.forEach((st) => {
      const req = st.requiredRoles || {};
      Object.entries(req).forEach(([role, count]) => {
        const expr = [];
        employees
          .filter((e) => e.role === role)
          .forEach((e) => {
            const v = varIndex.get(`${e.id}-${String(st.id)}-${d}`);
            if (v) expr.push({ name: v, coef: 1 });
          });
        if (expr.length > 0) {
          constraints.push({
            name: `role_${role}_${st.id}_${d}`,
            vars: expr,
            bnds: { type: GLPK.GLP_LO, lb: count, ub: 0 },
          });
        }
      });
    });
  });

  // Disponibilidad: x = 0 cuando no disponible
  days.forEach((d) => {
    employees.forEach((e) => {
      shiftTemplates.forEach((st) => {
        const isAvailable = (availability?.[e.id]?.[d] || []).includes(st.name);
        if (!isAvailable) {
          const v = varIndex.get(`${e.id}-${String(st.id)}-${d}`);
          if (v) {
            constraints.push({
              name: `availability_${v}`,
              vars: [{ name: v, coef: 1 }],
              bnds: { type: GLPK.GLP_FX, lb: 0, ub: 0 },
            });
          }
        }
      });
    });
  });

  // Máximo un turno por día por empleado: sum(x) <= 1
  days.forEach((d) => {
    employees.forEach((e) => {
      const expr = [];
      shiftTemplates.forEach((st) => {
        const v = varIndex.get(`${e.id}-${String(st.id)}-${d}`);
        if (v) expr.push({ name: v, coef: 1 });
      });
      if (expr.length > 0) {
        constraints.push({
          name: `one_shift_per_day_${e.id}_${d}`,
          vars: expr,
          bnds: { type: GLPK.GLP_UP, lb: 0, ub: 1 },
        });
      }
    });
  });

  // Vendedor fijo (si aplica): sum(x fixedSeller) >= 1
  if (store.requiresFixedSeller) {
    days.forEach((d) => {
      shiftTemplates.forEach((st) => {
        const expr = [];
        employees
          .filter((e) => e.isFixedSeller)
          .forEach((e) => {
            const v = varIndex.get(`${e.id}-${String(st.id)}-${d}`);
            if (v) expr.push({ name: v, coef: 1 });
          });
        if (expr.length > 0) {
          constraints.push({
            name: `fixed_seller_${st.id}_${d}`,
            vars: expr,
            bnds: { type: GLPK.GLP_LO, lb: 1, ub: 0 },
          });
        }
      });
    });
  }

  // Horas semanales por empleado: sum(hours * x) between [min, max]
  employees.forEach((e) => {
    const expr = [];
    days.forEach((d) => {
      shiftTemplates.forEach((st) => {
        const v = varIndex.get(`${e.id}-${String(st.id)}-${d}`);
        if (v) expr.push({ name: v, coef: st.hours ?? 0 });
      });
    });
    const min = Number.isFinite(e.minWeeklyHours) ? e.minWeeklyHours : 0;
    const max = Number.isFinite(e.maxWeeklyHours) ? e.maxWeeklyHours : 40;
    if (expr.length > 0) {
      constraints.push({
        name: `hours_min_${e.id}`,
        vars: expr,
        bnds: { type: GLPK.GLP_LO, lb: min, ub: 0 },
      });
      constraints.push({
        name: `hours_max_${e.id}`,
        vars: expr,
        bnds: { type: GLPK.GLP_UP, lb: 0, ub: max },
      });
    }
  });

  // Al menos un día libre por semana por empleado
  employees.forEach((e) => {
    const allWeekExpr = [];
    days.forEach((d) => {
      shiftTemplates.forEach((st) => {
        const v = varIndex.get(`${e.id}-${String(st.id)}-${d}`);
        if (v) allWeekExpr.push({ name: v, coef: 1 });
      });
    });
    if (allWeekExpr.length > 0) {
      constraints.push({
        name: `day_off_${e.id}`,
        vars: allWeekExpr,
        bnds: {
          type: GLPK.GLP_UP,
          lb: 0,
          ub: (days.length - 1) * shiftTemplates.length,
        },
      });
    }
  });

  // Objetivo: factibilidad pura (coef = 0)
  const objective = varNames.map((name) => ({ name, coef: 0 }));

  const lp = {
    name: `schedule_store_${store.id}_${week}`,
    objective: { direction: GLPK.GLP_MIN, name: "obj", vars: objective },
    subjectTo: constraints,
    bounds: varNames.map((name) => ({ name, type: GLPK.GLP_DB, lb: 0, ub: 1 })),
    binaries: varNames,
  };

  // Depuración opcional
  console.log(JSON.stringify(lp.subjectTo.slice(0, 5), null, 2));
  console.log(lp.bounds.slice(0, 5));

  const result = GLPK.solve(lp, { msgLevel: GLPK.GLP_MSG_OFF });

  // Validar resultado
  if (!result || !Array.isArray(result.vars)) {
    throw new Error(
      "Solver no devolvió variables; revisa factibilidad y modelo"
    );
  }
  if (result.status !== GLPK.GLP_OPT && result.status !== GLPK.GLP_FEAS) {
    throw new Error(`Modelo infactible o no óptimo: status ${result.status}`);
  }

  // Mapear variables activas a asignaciones
  const chosen = result.vars
    .filter((v) => v.value === 1)
    .map((v) => {
      const parts = v.name.split("_");
      if (parts.length !== 4) return null;
      const [_, eId, stId, day] = parts;
      return { employeeId: Number(eId), shiftTemplateId: Number(stId), day };
    })
    .filter(Boolean);

  return { status: result.status, assignments: chosen };
}
