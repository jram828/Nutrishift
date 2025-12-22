import { Router } from 'express';

import {postSeedHandler } from '../handlers/seedHandlers.js';

const seedRouter = Router();



seedRouter.post('/', postSeedHandler);


export default seedRouter;