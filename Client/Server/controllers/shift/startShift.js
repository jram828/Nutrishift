import { isSunday } from "date-fns";
import { models } from "../../DB.js";
import { isColombiaHoliday } from "../../utils/colombiaHolidays.js";

const { Shift } = models;

const startShift = async (employeeId) => {
  try {
    const now = new Date();

    const latestOpen = await Shift.findOne({
      where: { employeeId, endAt: null },
      order: [["startAt", "DESC"]],
    });

    if (latestOpen) {
      return { error: "Ya existe jornada iniciada" };
    }

    const isSun = isSunday(now);
    const isHol = isColombiaHoliday(now);

    const shift = await Shift.create({
      employeeId,
      startAt: now,
      isSunday: isSun,
      isHoliday: isHol,
    });

    return shift;
  } catch (error) {
    console.error("❌ Error al iniciar el turno:", error.message);
  }
};

export { startShift };