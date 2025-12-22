import { Op } from "sequelize";
import { models } from "../../DB.js";

const { Employee, Shift } = models;

const getShifts = async (start, end) => {
  try {
    console.log("Consultando turnos para rango:", { start, end });

    // Parsear fechas base
    const [sy, sm, sd] = start.split("-").map(Number);
    const [ey, em, ed] = end.split("-").map(Number);

    // Inicio: 05:00 UTC del día start (equivale a 00:00 local)
    const startDate = new Date(Date.UTC(sy, sm - 1, sd, 5, 0, 0, 0));
    // Fin: 05:00 UTC del día siguiente a end (equivale a 00:00 local del lunes siguiente)
    const endDate = new Date(Date.UTC(ey, em - 1, ed + 1, 5, 0, 0, 0));

    console.log("Rango de fechas para obtener turnos (UTC):", {
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
    });

    const shifts = await Shift.findAll({
      where: {
        startAt: { [Op.lt]: endDate },
        endAt: { [Op.gt]: startDate },
      },
      include: [{ model: Employee }],
    });

    console.log(`Turnos encontrados entre ${start} y ${end}:`, shifts.length);

    const byEmployee = {};

    for (const s of shifts) {
      const e = s.Employee;
      if (!byEmployee[e.cedula]) {
        byEmployee[e.cedula] = {
          cedula: e.cedula,
          fullName: e.fullName,
          salary: e.salary,
          position: e.position, 
          area: e.area,
          totalWorked: 0,
          regular: 0,
          extraDay: 0,
          extraNight: 0,
          night: 0,
          extraHoliday: 0,          // extras en domingos/festivos
          nightHoliday: 0,          // nocturnas en domingos/festivos
          extraNightHoliday: 0,     // extras nocturnas en domingos/festivos
          sundayCount: 0,
          holidayCount: 0,
          days: new Map(),
        };
      }

      const emp = byEmployee[e.cedula];

      // Acumulación general
      emp.totalWorked += s.workedHours;
      emp.regular += s.regularHours;
      emp.extraDay += s.extraHoursDay;
      emp.extraNight += s.extraHoursNight;
      emp.night += s.nightHours;

      // Exclusivas para domingos/festivos
      if (s.isSunday || s.isHoliday) {
        emp.extraHoliday += s.extraHoursDayHoliday || 0;
        emp.nightHoliday += s.nightHoursHoliday || 0;
        emp.extraNightHoliday += s.extraHoursNightHoliday || 0;
      }

      const dateKey = s.startAt.toISOString().slice(0, 10);

      if (emp.days.has(dateKey)) {
        const existing = emp.days.get(dateKey);
        existing.sunday = existing.sunday || (s.isSunday ? 1 : 0);
        existing.holiday = existing.holiday || (s.isHoliday ? 1 : 0);
        emp.days.set(dateKey, existing);
      } else {
        emp.days.set(dateKey, {
          date: s.startAt,
          sunday: s.isSunday ? 1 : 0,
          holiday: s.isHoliday ? 1 : 0,
        });
      }
    }

    // Convertir Map → array y contar domingos/festivos
    for (const emp of Object.values(byEmployee)) {
      emp.days = Array.from(emp.days.values());
      emp.sundayCount = emp.days.filter(d => d.sunday === 1).length;
      emp.holidayCount = emp.days.filter(d => d.holiday === 1).length;
    }

    // Obtener todos los empleados aunque no tengan turnos
    const allEmployees = await Employee.findAll();
    for (const e of allEmployees) {
      if (!byEmployee[e.cedula]) {
        byEmployee[e.cedula] = {
          cedula: e.cedula,
          fullName: e.fullName,
          totalWorked: 0,
          regular: 0,
          extraDay: 0,
          extraNight: 0,
          night: 0,
          extraHoliday: 0,
          nightHoliday: 0,
          extraNightHoliday: 0,
          sundayCount: 0,
          holidayCount: 0,
          days: [],
        };
      }
    }

    // Orden automático por primer dígito de cédula y luego numérico
    const employeesData = Object.values(byEmployee).sort((a, b) => {
      const aFirst = a.cedula[0];
      const bFirst = b.cedula[0];
      if (aFirst !== bFirst) return aFirst.localeCompare(bFirst);
      return parseInt(a.cedula, 10) - parseInt(b.cedula, 10);
    });

    return employeesData;
  } catch (error) {
    console.error("❌ Error al consultar los turnos:", error.message);
  }
};

export { getShifts };