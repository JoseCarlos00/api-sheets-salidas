import {
	CAMIONES_RANGE,
	CHOFERES_RANGE,
	TIENDAS_RANGE,
	TRANSPORTISTAS_RANGE,
} from '../constants.js';
import type {
	Camion,
	CatalogosResponse,
	Chofer,
	Estatus,
	Tienda,
	Transportista,
} from '../models/catalogos.model.js';
import { AppError } from '../errors/appError.js';
import { fetchGoogleSheetRange } from './googleSheetService.js';

function cell(row: string[], index: number, sheet: string): string {
	const value = row[index]?.trim();
	if (!value) {
		throw new AppError(500, 'INVALID_SHEET_DATA', `Hay datos incompletos en la hoja ${sheet}.`);
	}
	return value;
}

function activeStatus(value: string, sheet: string): Estatus {
	if (value !== 'Activo' && value !== 'Inactivo') {
		throw new AppError(500, 'INVALID_SHEET_DATA', `El estatus en la hoja ${sheet} debe ser Activo o Inactivo.`);
	}
	return value;
}

function populatedRows(rows: string[][]): string[][] {
	return rows.filter((row) => row.some((value) => value?.trim()));
}

export async function getCatalogos(): Promise<CatalogosResponse> {
	const [choferRows, transportistaRows, tiendaRows, camionRows] = await Promise.all([
		fetchGoogleSheetRange(CHOFERES_RANGE),
		fetchGoogleSheetRange(TRANSPORTISTAS_RANGE),
		fetchGoogleSheetRange(TIENDAS_RANGE),
		fetchGoogleSheetRange(CAMIONES_RANGE),
	]);

	const choferes: Chofer[] = populatedRows(choferRows).map((row) => {
		const tipo = cell(row, 2, 'CHOFERES');
		
		if (tipo !== 'Local' && tipo !== 'Foranea') {
			throw new AppError(500, 'INVALID_SHEET_DATA', 'El tipo de un chofer debe ser Local o Foranea.');
		}
		return {
			id: cell(row, 0, 'CHOFERES'),
			nombre: cell(row, 1, 'CHOFERES'),
			tipo,
			estatus: activeStatus(cell(row, 3, 'CHOFERES'), 'CHOFERES'),
		};
	});

	const transportistas: Transportista[] = populatedRows(transportistaRows).map((row) => ({
		id: cell(row, 0, 'TRANSPORTISTAS'),
		nombre: cell(row, 1, 'TRANSPORTISTAS'),
		estatus: activeStatus(cell(row, 2, 'TRANSPORTISTAS'), 'TRANSPORTISTAS'),
	}));

	
	const tiendas: Tienda[] = populatedRows(tiendaRows).map((row) => {
		const tipo = cell(row, 2, 'TIENDAS');

		if (tipo !== 'Local' && tipo !== 'Foranea') {
			throw new AppError(500, 'INVALID_SHEET_DATA', 'El tipo de una tienda debe ser Local o Foranea.');
		}

		return {
			clave: cell(row, 0, 'TIENDAS'),
			nombre: cell(row, 1, 'TIENDAS'),
			tipo,
			estatus: activeStatus(cell(row, 3, 'TIENDAS'), 'TIENDAS'),
		}
	});

	const camiones: Camion[] = populatedRows(camionRows).map((row) => ({
		id: cell(row, 0, 'CAMIONES'),
		nombre: cell(row, 1, 'CAMIONES'),
		estatus: activeStatus(cell(row, 2, 'CAMIONES'), 'CAMIONES'),
	}));

	return { choferes, transportistas, tiendas, camiones };
}
