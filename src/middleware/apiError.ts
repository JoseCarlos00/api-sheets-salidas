import type { ErrorRequestHandler } from 'express';
import { AppError } from '../errors/appError.js';

export const apiErrorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
	if (error instanceof AppError) {
		res.status(error.statusCode).json({
			success: false,
			error: {
				code: error.code,
				message: error.message,
				...(error.details === undefined ? {} : { details: error.details }),
			},
		});
		return;
	}

	if (error instanceof SyntaxError && 'status' in error && error.status === 400) {
		res.status(400).json({
			success: false,
			error: { code: 'INVALID_JSON', message: 'El cuerpo de la solicitud no contiene JSON válido.' },
		});
		return;
	}

	console.error('Error no controlado en la API:', error);
	res.status(500).json({
		success: false,
		error: { code: 'INTERNAL_ERROR', message: 'Ocurrió un error interno.' },
	});
};
