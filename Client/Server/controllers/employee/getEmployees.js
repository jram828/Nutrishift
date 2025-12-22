import { models } from "../../DB.js";

const { Employee} =  models;

const getEmployees = async (storeId) => {
  try {


  const employees = await Employee.findAll({ where: { storeId } });
  return employees;
  } catch (error) {
    console.error("❌ Error al consultar los empleados:", error.message);
  }
};
export { getEmployees };