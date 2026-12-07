import { google } from 'googleapis';
import { SERVICE_ACCOUNT } from '../config/config.js';
import { SPREAD_SHEET_ID } from '../constants.js';
import { AppError } from '../errors/appError.js';

const sheetsAuth = new google.auth.JWT(SERVICE_ACCOUNT.client_email, undefined, SERVICE_ACCOUNT.private_key, [
	'https://www.googleapis.com/auth/spreadsheets',
]);

const sheets = google.sheets({ version: 'v4', auth: sheetsAuth });

export async function fetchGoogleSheetRange(range: string): Promise<string[][]> {
	try {
		const result = await sheets.spreadsheets.values.get({
			spreadsheetId: SPREAD_SHEET_ID,
			range,
		});

		return (result.data.values || []) as string[][];
	} catch (error) {
		console.error(`Error al leer Google Sheets (${range}):`, error);
		throw new AppError(503, 'SHEETS_UNAVAILABLE', 'Google Sheets no está disponible.');
	}
}

export async function appendGoogleSheetRow(range: string, values: string[]): Promise<void> {
	try {
		await sheets.spreadsheets.values.append({
			spreadsheetId: SPREAD_SHEET_ID,
			range,
			valueInputOption: 'USER_ENTERED',
			insertDataOption: 'INSERT_ROWS',
			requestBody: { values: [values] },
		});
	} catch (error) {
		console.error(`Error al agregar una fila a Google Sheets (${range}):`, error);
		throw new AppError(503, 'SHEETS_UNAVAILABLE', 'No se pudo guardar el registro en Google Sheets.');
	}
}

function normalizeHeader(value: string): string {
	return value
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.trim()
		.toLocaleUpperCase('es-MX');
}

export async function getValidatedSheetHeaders(
	sheetName: string,
	requiredHeaders: string[],
): Promise<string[]> {
	const headers = (await fetchGoogleSheetRange(`${sheetName}!A1:AZ1`))[0] ?? [];
	const normalizedHeaders = headers.map(normalizeHeader);
	const missingHeaders = requiredHeaders.filter((header) => !normalizedHeaders.includes(normalizeHeader(header)));

	if (missingHeaders.length > 0) {
		throw new AppError(500, 'INVALID_SHEET_HEADERS', `Faltan encabezados en la hoja ${sheetName}.`, {
			missing: missingHeaders,
		});
	}

	const duplicateHeaders = normalizedHeaders.filter(
		(header, index) => header && normalizedHeaders.indexOf(header) !== index,
	);
	if (duplicateHeaders.length > 0) {
		throw new AppError(500, 'INVALID_SHEET_HEADERS', `Hay encabezados duplicados en la hoja ${sheetName}.`);
	}

	return headers;
}

export async function appendGoogleSheetRowByHeader(
	sheetName: string,
	headers: string[],
	valuesByHeader: Record<string, string>,
): Promise<void> {
	const normalizedValues = new Map(
		Object.entries(valuesByHeader).map(([header, value]) => [normalizeHeader(header), value]),
	);
	const values = headers.map((header) => normalizedValues.get(normalizeHeader(header)) ?? '');
	await appendGoogleSheetRow(`${sheetName}!A:AZ`, values);
}

export async function updateGoogleSheetCell(range: string, value: string): Promise<void> {
	try {
		await sheets.spreadsheets.values.update({
			spreadsheetId: SPREAD_SHEET_ID,
			range,
			valueInputOption: 'USER_ENTERED',
			requestBody: { values: [[value]] },
		});
	} catch (error) {
		console.error(`Error al actualizar Google Sheets (${range}):`, error);
		throw new AppError(503, 'SHEETS_UNAVAILABLE', 'No se pudo actualizar el folio en Google Sheets.');
	}
}
