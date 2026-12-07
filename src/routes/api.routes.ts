import { Router } from 'express';
import catalogosRouter from './catalogos.routes.js';
import foliosRouter from './folios.routes.js';
import salidasRouter from './salidas.routes.js';

const apiRouter = Router();
apiRouter.use('/catalogos', catalogosRouter);
apiRouter.use('/folios', foliosRouter);
apiRouter.use('/salidas', salidasRouter);

export default apiRouter;
