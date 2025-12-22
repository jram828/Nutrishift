import { endShift } from "../controllers/shift/endShift.js";
import { getShifts } from "../controllers/shift/getShifts.js";
import { startShift } from "../controllers/shift/startShift.js";

const getShiftsHandler = async (req, res) => {
  let response;
  const { start, end} = req.query;
  try {
    response = await getShifts(start, end);
    res.status(200).json(response);
  } catch (error) {
    console.log(error);
    res.status(400).json({ error: error.message });
  }
};

const endShiftHandler = async (req, res) => {
  let response;
  const { employeeId } = req.body;
  try {
    response = await endShift(employeeId);
    res.status(200).json(response);
  } catch (error) {
    console.log(error);
    res.status(400).json({ error: error.message });
  }
};

const startShiftHandler = async (req, res) => {
  let response;
  const { employeeId } = req.body;
  try {
    response = await startShift(employeeId);
    res.status(200).json(response);
  } catch (error) {
    console.log(error);
    res.status(400).json({ error: error.message });
  }
};

export { getShiftsHandler, endShiftHandler, startShiftHandler };