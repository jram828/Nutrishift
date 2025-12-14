import { Router } from 'express';
import { postScheduleHandler, publishScheduleHandler } from '../handlers/scheduleHandlers.js';

const scheduleRouter = Router();

scheduleRouter.post('/generate', postScheduleHandler);

scheduleRouter.put('/:id/publish', publishScheduleHandler );

export default scheduleRouter;