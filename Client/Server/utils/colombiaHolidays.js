// utils/colombiaHolidays.js
import { addDays, isSunday, format } from 'date-fns';
import { es } from 'date-fns/locale';

// Festivos fijos
const fixedHolidays = (year) => [
  `${year}-01-01`, // Año Nuevo
  `${year}-05-01`, // Día del Trabajo
  `${year}-07-20`, // Independencia
  `${year}-08-07`, // Batalla de Boyacá
  `${year}-12-08`, // Inmaculada Concepción
  `${year}-12-25`, // Navidad
];

// Cálculo de Semana Santa (algoritmo Meeus/Jones/Butcher)
function easterDate(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

// Festivos “puente” y religiosos (lista representativa)
function movableHolidays(year) {
  const easter = easterDate(year);
  const holyThursday = addDays(easter, -3);
  const goodFriday = addDays(easter, -2);
  const corpusChristi = addDays(easter, 60);
  const sacredHeart = addDays(easter, 68);
  const ascension = addDays(easter, 43);
  const epiphany = new Date(year, 0, 6);
  const saintJoseph = new Date(year, 2, 19);
  const saintPeterPaul = new Date(year, 5, 29);
  const assumption = new Date(year, 7, 15);
  const columbus = new Date(year, 9, 12);
  const allSaints = new Date(year, 10, 1);
  const independenceCartagena = new Date(year, 10, 11);
  const immaculate = new Date(year, 11, 8);

  // Colombia aplica ley de puentes a varios; normalizamos al lunes siguiente si no caen lunes
  function toMonday(date) {
    const day = date.getDay(); // 0 dom, 1 lun, ...
    return addDays(date, day === 1 ? 0 : (8 - day) % 7);
  }

  const dates = [
    holyThursday,
    goodFriday,
    toMonday(ascension),
    toMonday(corpusChristi),
    toMonday(sacredHeart),
    toMonday(epiphany),
    toMonday(saintJoseph),
    toMonday(saintPeterPaul),
    toMonday(assumption),
    toMonday(columbus),
    toMonday(allSaints),
    toMonday(independenceCartagena),
    immaculate, // este es fijo, ya incluido
  ];

  return dates.map((d) => format(d, 'yyyy-MM-dd'));
}

function getColombiaHolidays(year) {
  const set = new Set();
  fixedHolidays(year).forEach((d) => set.add(d));
  movableHolidays(year).forEach((d) => set.add(d));
  return set;
}

function isColombiaHoliday(date) {
  const d = new Date(date);
  const y = d.getFullYear();
  const set = getColombiaHolidays(y);
  const key = format(d, 'yyyy-MM-dd');
  return set.has(key);
}

export { isColombiaHoliday, isSunday };