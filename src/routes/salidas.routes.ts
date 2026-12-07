import { Router } from 'express';
import { registrarForaneas, registrarLocales } from '../controllers/salidas.controller.js';

const salidasRouter = Router();
salidasRouter.post('/locales', registrarLocales);
salidasRouter.post('/foraneas', registrarForaneas);

export default salidasRouter;