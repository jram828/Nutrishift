// utils/sortEmployees.js
export function sortByCedula(employees) {
  return employees.sort((a, b) => {
    const aFirst = a.cedula[0];
    const bFirst = b.cedula[0];
    if (aFirst !== bFirst) {
      return aFirst.localeCompare(bFirst); // primero por primer dígito
    }
    // si tienen el mismo primer dígito, ordenar numéricamente
    return parseInt(a.cedula, 10) - parseInt(b.cedula, 10);
  });
}