import { models } from "../../DB.js";
import { calcShiftBreakdown } from "../../utils/hoursCalc.js";

const { Shift } = models;

const endShift = async (employeeId) => {
  try {
    const now = new Date();

    const openShift = await Shift.findOne({
      where: { employeeId, endAt: null },
      order: [["startAt", "DESC"]],
      raw: false, // 👈 importante para poder modificar y guardar
    });

    console.log("Jornada abierta encontrada:", openShift);
    if (!openShift) {
      return { error: "No hay jornada abierta" };
    }

    const start = new Date(openShift.startAt);
    console.log("Start convertido:", start);

    // breakdown debe devolver TODOS los campos que getShifts acumula
    const breakdown = calcShiftBreakdown(start, now);

    console.log("Breakdown calculado:", breakdown);

    // Actualizar campos del turno
    openShift.endAt = now;
    openShift.workedHours = breakdown.workedHours;
    openShift.regularHours = breakdown.regularHours;
    openShift.extraHoursDay = breakdown.extraHoursDay;
    openShift.extraHoursNight = breakdown.extraHoursNight;
    openShift.nightHours = breakdown.nightHours;

    // 👇 coherencia con getShifts: campos exclusivos de domingos/festivos
    openShift.extraHoursDayHoliday = breakdown.extraHoursDayHoliday || 0;
    openShift.nightHoursHoliday = breakdown.nightHoursHoliday || 0;
    openShift.extraHoursNightHoliday = breakdown.extraHoursNightHoliday || 0;

    // flags de domingo/festivo
    openShift.isSunday = breakdown.isSunday || false;
    openShift.isHoliday = breakdown.isHoliday || false;

    await openShift.save();

    return openShift;
  } catch (error) {
    console.error("❌ Error al finalizar el turno:", error.message);
  }
};

export { endShift };