// utils/hoursCalc.js
import { differenceInMinutes, setHours, setMinutes, max, min } from "date-fns";
import { isColombiaHoliday, isSunday } from "../utils/colombiaHolidays.js";

const REGULAR_DAILY_HOURS = 7.33; // horas laborales por día
const NIGHT_START_HOUR = 19;      // 7 pm

function clampIntervalMinutes(aStart, aEnd, bStart, bEnd) {
  // asegúrate de que todos sean objetos Date válidos
  const start = max([aStart, bStart]); // 👈 ahora con array
  const end = min([aEnd, bEnd]);       // 👈 ahora con array

  return end > start ? differenceInMinutes(end, start) : 0;
}



function calcShiftBreakdown(startAt, endAt) {
  if (!endAt || endAt <= startAt) {
    return {
      workedHours: 0,
      regularHours: 0,
      extraHoursDay: 0,
      extraHoursNight: 0,
      nightHours: 0,
      extraHoursDayHoliday: 0,
      nightHoursHoliday: 0,
      extraHoursNightHoliday: 0,
      isSunday: false,
      isHoliday: false,
    };
  }

  const totalMin = differenceInMinutes(endAt, startAt);
  const totalHours = totalMin / 60;

  // Ventana nocturna (ej: 19:00)
  const nightStart = setMinutes(setHours(new Date(startAt), NIGHT_START_HOUR), 0);

  // Cap de horas regulares (7.33h)
  const regularMinutesCap = Math.round(REGULAR_DAILY_HOURS * 60);
  const regularEndCap = new Date(startAt.getTime() + regularMinutesCap * 60000);

  // Minutos nocturnos dentro del tramo regular
  const nocturnaRegularMin = clampIntervalMinutes(
    startAt,
    endAt,
    max([startAt, nightStart]),
    min([endAt, regularEndCap])
  );

  const regularMinutesActual = Math.min(totalMin, regularMinutesCap);
  const extraMinutes = Math.max(0, totalMin - regularMinutesActual);

  // Extra nocturna: después de 7.33h y después de 19:00
  const extraNightMin = clampIntervalMinutes(
    max([startAt, regularEndCap]),
    endAt,
    max([startAt, nightStart]),
    endAt
  );

  // Extra diurna: resto de extras fuera de nocturna
  const extraDayMin = extraMinutes - extraNightMin;

  // --- Flags de domingo/festivo ---
  const isSundayFlag = isSunday(startAt);
  const isHolidayFlag = isColombiaHoliday(startAt);

  // --- Horas especiales en domingos/festivos ---
  const extraHoursDayHoliday = (isSundayFlag || isHolidayFlag) ? +(extraDayMin / 60).toFixed(2) : 0;
  const nightHoursHoliday = (isSundayFlag || isHolidayFlag) ? +(nocturnaRegularMin / 60).toFixed(2) : 0;
  const extraHoursNightHoliday = (isSundayFlag || isHolidayFlag) ? +(extraNightMin / 60).toFixed(2) : 0;

  return {
    workedHours: +(totalHours.toFixed(2)),
    regularHours: +((regularMinutesActual / 60).toFixed(2)),
    nightHours: +((nocturnaRegularMin / 60).toFixed(2)),
    extraHoursNight: +((extraNightMin / 60).toFixed(2)),
    extraHoursDay: +((extraDayMin / 60).toFixed(2)),

    // nuevos campos coherentes con getShifts
    extraHoursDayHoliday,
    nightHoursHoliday,
    extraHoursNightHoliday,
    isSunday: isSundayFlag,
    isHoliday: isHolidayFlag,
  };
}

export { calcShiftBreakdown, REGULAR_DAILY_HOURS, NIGHT_START_HOUR };