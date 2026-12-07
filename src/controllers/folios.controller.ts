import type { RequestHandler } from 'express';
import type { TipoSalida } from '../models/folios.model.js';
import { getFolioPreview } from '../services/folios.service.js';

export function consultarFolio(tipo: TipoSalida): RequestHandler {
	return async (_req, res) => {
		const data = await getFolioPreview(tipo);
		res.status(200).json({ success: true, data });
	};
}
