// routes/shifts.js
import express from "express";
import { endShiftHandler, getShiftsHandler, startShiftHandler } from "../handlers/shiftHandlers.js";


const shiftRouter = express.Router();

shiftRouter.post("/start", startShiftHandler);

shiftRouter.post("/end", endShiftHandler);
// Reporte semanal por empleado
shiftRouter.get("/weekly", getShiftsHandler);

export default shiftRouter;