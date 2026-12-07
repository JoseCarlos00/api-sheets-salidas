import { Router } from 'express';
import { descargarCatalogos } from '../controllers/catalogos.controller.js';

const catalogosRouter = Router();
catalogosRouter.get('/', descargarCatalogos);

export default catalogosRouter;