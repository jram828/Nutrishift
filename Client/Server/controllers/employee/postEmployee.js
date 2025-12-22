import { models } from "../../DB.js";

const { Employee} =  models;

const postEmployee = async (data) => {
  try {


  const emp = await Employee.create(data);
  return emp;
  } catch (error) {
    console.error("❌ Error al crear el empleado:", error.message);
  }
};
export { postEmployee };