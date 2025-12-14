import { Router } from "express";

const router = Router();

import storesRoutes from './routes/stores.js';
import employeesRoutes from './routes/employees.js';
import scheduleRoutes from './routes/schedule.js';

// Rutas
router.use('/stores', storesRoutes);
router.use('/employees', employeesRoutes);
router.use('/schedule', scheduleRoutes);

export default router;
