import type { RequestHandler } from 'express';
import { AppError } from '../errors/appError.js';
import type { CuatroCampos, SalidaForaneaRequest, SalidaLocalesRequest } from '../models/salidas.model.js';
import { registrarSalidaForaneas, registrarSalidaLocales } from '../services/salidas.service.js';

type JsonRecord = Record<string, unknown>;

function objectValue(value: unknown, field: string): JsonRecord {
	if (typeof value !== 'object' || value === null || Array.isArray(value)) {
		throw new AppError(400, 'VALIDATION_ERROR', `El campo ${field} debe ser un objeto.`, { field });
	}
	return value as JsonRecord;
}

function stringValue(record: JsonRecord, field: string, allowEmpty = false): string {
	const value = record[field];
	
	if (typeof value !== 'string' || (!allowEmpty && !value.trim())) {
		throw new AppError(400, 'VALIDATION_ERROR', `El campo ${field} debe ser texto${allowEmpty ? '' : ' no vacío'}.`, {
			field,
		});
	}
	return value.trim();
}

function optionalStringValue(record: JsonRecord, field: string): string | undefined {
	const value = record[field];
	if (value === undefined) {
		return undefined;
	}
	if (typeof value !== 'string') {
		throw new AppError(400, 'VALIDATION_ERROR', `El campo ${field} debe ser texto.`, { field });
	}
	return value.trim() || undefined;
}

function numberValue(record: JsonRecord, field: string): number {
	const value = record[field];
	if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) {
		throw new AppError(400, 'VALIDATION_ERROR', `El campo ${field} debe ser un entero no negativo.`, { field });
	}
	return value;
}

function dateValue(record: JsonRecord): string {
	const value = stringValue(record, 'fecha');
	const datePattern = /^\d{4}-\d{2}-\d{2}$/;
	const parsed = new Date(`${value}T00:00:00.000Z`);
	if (!datePattern.test(value) || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
		throw new AppError(400, 'VALIDATION_ERROR', 'El campo fecha debe tener el formato YYYY-MM-DD.', {
			field: 'fecha',
		});
	}
	return value;
}

function fourFields(record: JsonRecord, field: string): CuatroCampos {
	const value = record[field];
	if (!Array.isArray(value) || value.length !== 4 || !value.every((item) => typeof item === 'string')) {
		throw new AppError(400, 'VALIDATION_ERROR', `El campo ${field} debe contener exactamente cuatro textos.`, {
			field,
		});
	}
	return value.map((item: string) => item.trim()).filter((item: string) => item.length > 0) as CuatroCampos;
}

function materials(record: JsonRecord, fields: string[]): Record<string, number> {
	const value = objectValue(record.materiales, 'materiales');
	return Object.fromEntries(fields.map((field) => [field, numberValue(value, field)]));
}

function salidaBase(record: JsonRecord) {
	const requestId = stringValue(record, 'requestId');
	if (requestId.length > 128) {
		throw new AppError(400, 'VALIDATION_ERROR', 'requestId no puede exceder 128 caracteres.', {
			field: 'requestId',
		});
	}

	return {
		requestId,
		fecha: dateValue(record),
		choferId: optionalStringValue(record, 'choferId'),
		destinoClave: stringValue(record, 'destinoClave'),
		sobres: fourFields(record, 'sobres'),
		traslados: fourFields(record, 'traslados'),
		pedidos: fourFields(record, 'pedidos'),
		papeleria: fourFields(record, 'papeleria'),
		bultos: numberValue(record, 'bultos'),
	};
}

function parseSalidaLocales(value: unknown): SalidaLocalesRequest {
	const record = objectValue(value, 'body');
	const base = salidaBase(record);
	const materialesValue = materials(record, ['plastico', 'carton', 'bolsas', 'atados']);

	return {
		...base,
		camionId: optionalStringValue(record, 'camionId'),
		ayudante: stringValue(record, 'ayudante', true),
		materiales: {
			plastico: materialesValue.plastico,
			carton: materialesValue.carton,
			bolsas: materialesValue.bolsas,
			atados: materialesValue.atados,
		},
		notas: stringValue(record, 'notas', true),
		marchamo: stringValue(record, 'marchamo', true),
	};
}

function parseSalidaForaneas(value: unknown): SalidaForaneaRequest {
	const record = objectValue(value, 'body');
	const base = salidaBase(record);
	const materialesValue = materials(record, ['carton', 'bolsas', 'rollos', 'atados']);
	
	return {
		...base,
		transportistaId: stringValue(record, 'transportistaId'),
		materiales: {
			carton: materialesValue.carton,
			bolsas: materialesValue.bolsas,
			rollos: materialesValue.rollos,
			atados: materialesValue.atados,
		},
		placas: stringValue(record, 'placas', true),
		recibe: stringValue(record, 'recibe', true),
	};
}

export const registrarLocales: RequestHandler = async (req, res) => {
	const data = await registrarSalidaLocales(parseSalidaLocales(req.body));
	res.status(201).json({ success: true, data, message: 'Salida registrada correctamente.' });
};

export const registrarForaneas: RequestHandler = async (req, res) => {
	const data = await registrarSalidaForaneas(parseSalidaForaneas(req.body));
	res.status(201).json({ success: true, data, message: 'Salida registrada correctamente.' });
};
