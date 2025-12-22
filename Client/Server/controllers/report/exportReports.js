// controllers/exportController.js
import { models } from "../../DB.js";
import ExcelJS from "exceljs";
import { Op } from "sequelize";
import { sortByCedula } from "../../utils/sortEmployees.js";
import { endOfDay } from "date-fns";

const { Employee, Shift } = models;

function applyTableStyles(ws) {
  ws.columns.forEach((col) => {
    col.width = 18;
  });
}

export const exportReports = async (start, end) => {
  try {
    // Parsear fechas base
    const [sy, sm, sd] = start.split("-").map(Number);
    const [ey, em, ed] = end.split("-").map(Number);

    // Inicio: 05:00 UTC del día start
    const startDate = new Date(Date.UTC(sy, sm - 1, sd, 5, 0, 0, 0));
    // Fin: 05:00 UTC del día siguiente a end
    const endDate = new Date(Date.UTC(ey, em - 1, ed + 1, 5, 0, 0, 0));

console.log("Exportando reporte para rango:", { startDate, endDate });
    const shifts = await Shift.findAll({
      where: { startAt: { [Op.gt]: startDate }, endAt: { [Op.lt]: endDate } },
      include: [{ model: Employee }],
    });
console.log(`Turnos encontrados entre ${start} y ${end}:`, shifts.length);
    // Agrupar por empleado
    const byEmployee = new Map();
    for (const s of shifts) {
      const e = s.Employee;
      if (!byEmployee.has(e.cedula)) byEmployee.set(e.cedula, { e, rows: [] });
      byEmployee.get(e.cedula).rows.push(s);
    }

    // Convertir a array y ordenar automáticamente por cédula
    let employeesData = Array.from(byEmployee.values()).map(({ e, rows }) => {
      return { cedula: e.cedula, fullName: e.fullName, salary: e.salary, position: e.position, area: e.area, rows };
    });
    employeesData = sortByCedula(employeesData);

    const workbook = new ExcelJS.Workbook();

    // === Hoja 1: Horas semanales ===
  
      const wsHoras = workbook.addWorksheet("Horas semanales");
      wsHoras.addRow([
        "Nombre","Cédula","Laboradas","Regulares","Extra diurna","Extra nocturna","Nocturnas",
        "Extras Dom/Fest","Recargo nocturno Dom/Fest","Extras nocturnas Dom/Fest"
      ]);
      for (const emp of employeesData) {
        const agg = emp.rows.reduce((acc, s) => {
          acc.worked += s.workedHours;
          acc.regular += s.regularHours;
          acc.extraDay += s.extraHoursDay;
          acc.extraNight += s.extraHoursNight;
          acc.night += s.nightHours;
          acc.extraHoliday += s.extraHoursDayHoliday || 0;
          acc.nightHoliday += s.nightHoursHoliday || 0;
          acc.extraNightHoliday += s.extraHoursNightHoliday || 0;
          return acc;
        }, { worked:0, regular:0, extraDay:0, extraNight:0, night:0, extraHoliday:0, nightHoliday:0, extraNightHoliday:0 });
        wsHoras.addRow([
          emp.fullName, emp.cedula,
          agg.worked.toFixed(2), agg.regular.toFixed(2),
          agg.extraDay.toFixed(2), agg.extraNight.toFixed(2), agg.night.toFixed(2),
          agg.extraHoliday.toFixed(2), agg.nightHoliday.toFixed(2), agg.extraNightHoliday.toFixed(2)
        ]);
      }
      applyTableStyles(wsHoras);
  

    // === Hoja 2: Dominicales y festivos ===

      const wsDomFest = workbook.addWorksheet("Dominicales y festivos");
      wsDomFest.addRow([
        "Nombre","Cédula","Fecha","Domingo","Festivo","Total","80% (Dom)","180% (Fest)"
      ]);
      for (const emp of employeesData) {
        emp.rows.forEach((s) => {
          const dom = s.isSunday ? 1 : 0;
          const fes = s.isHoliday ? 1 : 0;
          const total = dom + fes;
          wsDomFest.addRow([
            emp.fullName, emp.cedula,
            s.startAt.toISOString().slice(0,10),
            dom, fes, total, dom, fes
          ]);
        });
      }
      applyTableStyles(wsDomFest);


    // === Hoja 3: Novedades de nómina ===
    
      const wsNov = workbook.addWorksheet("Novedades de nómina");
      wsNov.addRow([
        "Nombre","Cédula","Salario","Cargo","Area","Nuevo Ingreso","Retiro",
        "Horas Extra diurnas","Recargo Nocturno","Horas Extra nocturnas",
        "Horas Extras Dom/Fest","Recargo Nocturno Dom/Fest","Horas Extras Nocturnas Dom/Fest",
        "Servicio Cofee No Salarial","Auxilio de Movilidad No Salarial","Bonificación No Salarial",
        "Licencia No Remunerada","Licencia Remunerada","Deducción Préstamo","Incapacidad","Vacaciones"
      ]);
      for (const emp of employeesData) {
        const agg = emp.rows.reduce((acc, s) => {
          acc.extraDay += s.extraHoursDay;
          acc.night += s.nightHours;
          acc.extraNight += s.extraHoursNight;
          acc.extraHoliday += s.extraHoursDayHoliday || 0;
          acc.nightHoliday += s.nightHoursHoliday || 0;
          acc.extraNightHoliday += s.extraHoursNightHoliday || 0;
          return acc;
        }, { extraDay:0, night:0, extraNight:0, extraHoliday:0, nightHoliday:0, extraNightHoliday:0 });
        wsNov.addRow([
          emp.fullName, emp.cedula, emp.salary, emp.position, emp.area,
          "", "", agg.extraDay.toFixed(2), agg.night.toFixed(2), agg.extraNight.toFixed(2),
          agg.extraHoliday.toFixed(2), agg.nightHoliday.toFixed(2), agg.extraNightHoliday.toFixed(2),
          "", "", "", "", "", "", "", ""
        ]);
      }
      applyTableStyles(wsNov);


    // === Hoja 4: Detalle de horas ===

      const wsDet = workbook.addWorksheet("Detalle de horas");
      wsDet.addRow([
        "Nombre","Cédula","Laboradas","Regulares","Horas extra diurnas","Recargo nocturno",
        "Horas extra nocturnas","Horas extra Dom/Fest","Recargo nocturno Dom/Fest","Horas extra nocturnas Dom/Fest"
      ]);
      for (const emp of employeesData) {
        const agg = emp.rows.reduce((acc, s) => {
          acc.worked += s.workedHours;
          acc.regular += s.regularHours;
          acc.extraDay += s.extraHoursDay;
          acc.night += s.nightHours;
          acc.extraNight += s.extraHoursNight;
          acc.extraHoliday += s.extraHoursDayHoliday || 0;
          acc.nightHoliday += s.nightHoursHoliday || 0;
          acc.extraNightHoliday += s.extraHoursNightHoliday || 0;
          return acc;
        }, { worked:0, regular:0, extraDay:0, night:0, extraNight:0, extraHoliday:0, nightHoliday:0, extraNightHoliday:0 });
        wsDet.addRow([
          emp.fullName, emp.cedula,
          agg.worked.toFixed(2), agg.regular.toFixed(2),
          agg.extraDay.toFixed(2), agg.night.toFixed(2), agg.extraNight.toFixed(2),
          agg.extraHoliday.toFixed(2), agg.nightHoliday.toFixed(2), agg.extraNightHoliday.toFixed(2)
        ]);
      }
      applyTableStyles(wsDet);
    


    // Retornar como Buffer
    const buffer = await workbook.xlsx.writeBuffer();
    return buffer;
  } catch (error) {
    console.error("❌ Error al exportar el reporte:", error.message);
    throw error;
  }
};