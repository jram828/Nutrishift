import { models } from "../../DB.js";

const { Employee} =  models;

const updateEmployee = async (id, data) => {
  try {
  const emp = await Employee.findByPk(id);
  if (!emp) return res.status(404).json({ error: 'Not found' });
  await emp.update(data);
  return emp;
  } catch (error) {
    console.error("❌ Error al actualizar el empleado:", error.message);
  }
};
export { updateEmployee };