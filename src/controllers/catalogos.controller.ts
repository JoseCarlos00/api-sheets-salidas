import type { RequestHandler } from 'express';
import { getCatalogos } from '../services/catalogos.service.js';

export const descargarCatalogos: RequestHandler = async (_req, res) => {
	const data = await getCatalogos();
	res.status(200).json({ success: true, data });
};
