import { FOLIOS_RANGE, SHEET_NAME_FOLIOS } from '../constants.js';
import type { FolioPreview, TipoSalida } from '../models/folios.model.js';
import { AppError } from '../errors/appError.js';
import { fetchGoogleSheetRange, updateGoogleSheetCell } from './googleSheetService.js';

interface FolioRow {
	sheetRow: number;
	prefix: string;
	lastNumber: number;
}

let writeQueue: Promise<void> = Promise.resolve();

function normalizeTipo(value: string | undefined): string {
	return value?.trim().toLocaleLowerCase('es-MX') ?? '';
}

async function findFolioRow(tipo: TipoSalida): Promise<FolioRow> {
	const rows = await fetchGoogleSheetRange(FOLIOS_RANGE);
	const wanted = tipo === 'locales' ? 'locales' : 'foraneas';
	const matches = rows
		.map((row, index) => ({ row, sheetRow: index + 2 }))
		.filter(({ row }) => normalizeTipo(row[0]) === wanted);

	if (matches.length !== 1) {
		throw new AppError(
			500,
			matches.length === 0 ? 'FOLIO_TYPE_NOT_CONFIGURED' : 'DUPLICATE_FOLIO_TYPE',
			matches.length === 0
				? `No hay una configuración única de folios para ${tipo}.`
				: `Hay más de una configuración de folios para ${tipo}.`,
		);
	}

	const { row, sheetRow } = matches[0];
	const prefix = row[1]?.trim();
	const lastNumber = Number(row[2]);
	if (!prefix || !Number.isSafeInteger(lastNumber) || lastNumber < 0) {
		throw new AppError(500, 'INVALID_FOLIO_CONFIGURATION', `La configuración de folios para ${tipo} no es válida.`);
	}

	return { sheetRow, prefix, lastNumber };
}

function formatFolio(prefix: string, number: number): string {
	return `${prefix}-${String(number).padStart(5, '0')}`;
}

export async function getFolioPreview(tipo: TipoSalida): Promise<FolioPreview> {
	const row = await findFolioRow(tipo);
	return { tipo, folio: formatFolio(row.prefix, row.lastNumber + 1) };
}

export function withNextFolio<T>(
	tipo: TipoSalida,
	save: (folio: string) => Promise<T>,
): Promise<T> {
	const operation = writeQueue.then(async () => {
		const row = await findFolioRow(tipo);
		const nextNumber = row.lastNumber + 1;
		await updateGoogleSheetCell(`${SHEET_NAME_FOLIOS}!C${row.sheetRow}`, String(nextNumber));
		return save(formatFolio(row.prefix, nextNumber));
	});

	writeQueue = operation.then(
		() => undefined,
		() => undefined,
	);
	return operation;
}