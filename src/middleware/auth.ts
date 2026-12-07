import { timingSafeEqual } from 'node:crypto';
import type { RequestHandler } from 'express';
import { config } from '../config/config.js';

export const authenticateApiToken: RequestHandler = (req, res, next) => {
	const authorization = req.get('authorization') ?? '';
	const match = /^Bearer\s+(.+)$/i.exec(authorization);
	const token = match?.[1];

	if (!token) {
		res.status(401).json({
			success: false,
			error: { code: 'UNAUTHORIZED', message: 'Se requiere un token de acceso válido.' },
		});
		return;
	}

	const received = Buffer.from(token);
	const expected = Buffer.from(config.API_SECRET_TOKEN);
	const valid = received.length === expected.length && timingSafeEqual(received, expected);

	if (!valid) {
		res.status(401).json({
			success: false,
			error: { code: 'UNAUTHORIZED', message: 'Se requiere un token de acceso válido.' },
		});
		return;
	}

	next();
};