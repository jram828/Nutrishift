import { Router } from 'express';

import { getEmployeesHandler, postEmployeeHandler, updateEmployeeHandler } from '../handlers/employeeHandlers.js';

const employeeRouter = Router();

employeeRouter.get('/:storeId', getEmployeesHandler);

employeeRouter.post('/', postEmployeeHandler);

employeeRouter.put('/:id', updateEmployeeHandler);
export default employeeRouter;