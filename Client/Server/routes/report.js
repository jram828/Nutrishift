import { Router } from 'express';

import { exportReportsHandler} from '../handlers/reportHandlers.js';

const reportRouter = Router();

reportRouter.get('/', exportReportsHandler);

export default reportRouter;