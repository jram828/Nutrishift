import { Router } from 'express';
import { getStoresHandler, postStoreHandler } from '../handlers/storeHandlers.js';


const storeRouter = Router();

storeRouter.get('/', getStoresHandler);

storeRouter.post('/', postStoreHandler);

export default storeRouter;