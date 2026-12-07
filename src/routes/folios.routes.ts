import { Router } from 'express';
import { consultarFolio } from '../controllers/folios.controller.js';

const foliosRouter = Router();
foliosRouter.get('/locales', consultarFolio('locales'));
foliosRouter.get('/foraneas', consultarFolio('foraneas'));

export default foliosRouter;
