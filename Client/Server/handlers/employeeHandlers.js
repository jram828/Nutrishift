import { getEmployees } from "../controllers/employee/getEmployees.js";
import { postEmployee } from "../controllers/employee/postEmployee.js";
import { updateEmployee } from "../controllers/employee/updateEmployee.js";

const getEmployeesHandler = async (req, res) => {
  let response;
  const { storeId } = req.params;
  try {
    response = await getEmployees(storeId);
    res.status(200).json(response);
  } catch (error) {
    console.log(error);
    res.status(400).json({ error: error.message });
  }
};

const postEmployeeHandler = async (req, res) => {
  let response;

  try {
    response = await postEmployee(req.body);
    res.status(200).json(response);
  } catch (error) {
    console.log(error);
    res.status(400).json({ error: error.message });
  }
};

const updateEmployeeHandler = async (req, res) => {
  let response;
  const { id } = req.params;

  const data = req.body;
  try {
    response = await updateEmployee(id, data);
    res.status(200).json(response);
  } catch (error) {
    console.log(error);
    res.status(400).json({ error: error.message });
  }
};

export { getEmployeesHandler, postEmployeeHandler, updateEmployeeHandler};
