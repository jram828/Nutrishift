import { Router } from "express";

const router = Router();

import storesRoutes from './../routes/stores.js';
import employeesRoutes from './../routes/employees.js';
import scheduleRoutes from './../routes/schedule.js';
import seedRoutes from './../routes/seed.js';
import shiftRoutes from './../routes/shifts.js';
import userRoutes from './../routes/user.js';
import loginRoute from './../routes/loginRoute.js';
import reportRouter from "./report.js";

// Rutas
router.use('/stores', storesRoutes);
router.use('/employees', employeesRoutes);
router.use('/schedule', scheduleRoutes);
router.use('/seed', seedRoutes);
router.use('/shifts', shiftRoutes);
router.use('/user', userRoutes);
router.use('/login', loginRoute);
router.use('/reports', reportRouter);

export default router;
