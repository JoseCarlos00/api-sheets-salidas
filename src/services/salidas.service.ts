import { randomUUID } from 'node:crypto';
import {
	SHEET_NAME_SALIDAS_FORANEAS,
	SHEET_NAME_SALIDAS_LOCALES,
} from '../constants.js';
import type { CatalogosResponse, Chofer, Tienda, Transportista } from '../models/catalogos.model.js';
import type { TipoSalida } from '../models/folios.model.js';
import type {
	CuatroCampos,
	SalidaForaneaRequest,
	SalidaLocalesRequest,
	SalidaRegistradaResponse,
} from '../models/salidas.model.js';
import { AppError } from '../errors/appError.js';
import { appendGoogleSheetRowByHeader, getValidatedSheetHeaders } from './googleSheetService.js';
import { getCatalogos } from './catalogos.service.js';
import { withNextFolio } from './folios.service.js';

interface IdempotencyEntry {
	fingerprint: string;
	promise: Promise<SalidaRegistradaResponse>;
	settled: boolean;
}

const idempotencyEntries = new Map<string, IdempotencyEntry>();
const MAX_IDEMPOTENCY_ENTRIES = 2000;

function activeRecord<T extends { id: string; nombre: string; estatus: string }>(
	items: T[],
	id: string,
	label: string,
): T {
	const item = items.find((candidate) => candidate.id === id);
	if (!item || item.estatus !== 'Activo') {
		throw new AppError(400, 'INVALID_SELECTION', `El ${label} seleccionado no existe o no está activo.`);
	}
	return item;
}

function activeTienda(catalogos: CatalogosResponse, clave: string): Tienda {
	const tienda = catalogos.tiendas.find((candidate) => candidate.clave === clave);
	if (!tienda || tienda.estatus !== 'Activo') {
		throw new AppError(400, 'INVALID_SELECTION', 'La tienda seleccionada no existe o no está activa.');
	}
	return tienda;
}

function activeChofer(catalogos: CatalogosResponse, id: string, tipo: 'Local' | 'Foranea'): Chofer {
	const chofer = activeRecord(catalogos.choferes, id, 'chofer');
	if (chofer.tipo !== tipo) {
		throw new AppError(400, 'INVALID_SELECTION', `El chofer seleccionado no está habilitado para ${tipo}.`);
	}
	return chofer;
}

function joinFields(values: CuatroCampos): string {
	return values.join(', ');
}

function asCell(value: string | number | boolean): string {
	return String(value);
}

function response(tipo: TipoSalida, folio: string): SalidaRegistradaResponse {
	return {
		registroId: randomUUID(),
		tipo,
		folio,
		fechaRegistro: new Date().toISOString(),
	};
}

function idempotently(
	requestId: string,
	request: SalidaLocalesRequest | SalidaForaneaRequest,
	tipo: TipoSalida,
	save: () => Promise<SalidaRegistradaResponse>,
): Promise<SalidaRegistradaResponse> {
	const fingerprint = JSON.stringify({ tipo, request });
	const existing = idempotencyEntries.get(requestId);
	if (existing) {
		if (existing.fingerprint !== fingerprint) {
			return Promise.reject(
				new AppError(409, 'REQUEST_ID_CONFLICT', 'requestId ya fue utilizado con datos diferentes.'),
			);
		}
		return existing.promise;
	}

	const entry: IdempotencyEntry = {
		fingerprint,
		promise: Promise.resolve().then(save),
		settled: false,
	};
	idempotencyEntries.set(requestId, entry);

	void entry.promise.then(
		() => {
			entry.settled = true;
			while (idempotencyEntries.size > MAX_IDEMPOTENCY_ENTRIES) {
				const oldestSettled = [...idempotencyEntries].find(([, candidate]) => candidate.settled)?.[0];
				if (!oldestSettled) break;
				idempotencyEntries.delete(oldestSettled);
			}
		},
		() => {
			if (idempotencyEntries.get(requestId) === entry) {
				idempotencyEntries.delete(requestId);
			}
		},
	);

	return entry.promise;
}

export async function registrarSalidaLocales(
	request: SalidaLocalesRequest,
): Promise<SalidaRegistradaResponse> {
	return idempotently(request.requestId, request, 'locales', async () => {
		const catalogos = await getCatalogos();
		const tienda = activeTienda(catalogos, request.destinoClave);
		const chofer = activeChofer(catalogos, request.choferId, 'Local');
		const camion = activeRecord(catalogos.camiones, request.camionId, 'camión');

		const requiredHeaders = [
			'FOLIO',
			'TIENDA',
			'FECHA',
			'CHOFER',
			'AYUDANTE',
			'CAMION',
			'CAJAS PLASTICO',
			'CAJAS CARTON',
			'BOLSAS',
			'ATADOS',
			'SOBRES',
			'TRASLADOS',
			'PEDIDOS CLIENTES',
			'PAPELERIA',
			'TOTAL DE BULTOS',
			'NOTAS',
			'MARCHAMO',
		];
		const headers = await getValidatedSheetHeaders(SHEET_NAME_SALIDAS_LOCALES, requiredHeaders);

		return withNextFolio('locales', async (folio) => {
			const values = {
				FOLIO: folio,
				TIENDA: tienda.nombre,
				FECHA: request.fecha,
				CHOFER: chofer.nombre,
				AYUDANTE: request.ayudante,
				CAMION: camion.nombre,
				'CAJAS PLASTICO': asCell(request.materiales.plastico),
				'CAJAS CARTON': asCell(request.materiales.carton),
				BOLSAS: asCell(request.materiales.bolsas),
				TAMBOS: '',
				ROLLOS: '',
				ATADOS: asCell(request.materiales.atados),
				SOBRES: joinFields(request.sobres),
				TRASLADOS: joinFields(request.traslados),
				'PEDIDOS CLIENTES': joinFields(request.pedidos),
				PAPELERIA: joinFields(request.papeleria),
				'TOTAL DE BULTOS': asCell(request.bultos),
				NOTAS: request.notas,
				MARCHAMO: request.marchamo,
			};
			await appendGoogleSheetRowByHeader(SHEET_NAME_SALIDAS_LOCALES, headers, values);
			return response('locales', folio);
		});
	});
}

export async function registrarSalidaForaneas(
	request: SalidaForaneaRequest,
): Promise<SalidaRegistradaResponse> {
	return idempotently(request.requestId, request, 'foraneas', async () => {
		const catalogos = await getCatalogos();
		const tienda = activeTienda(catalogos, request.destinoClave);
		const chofer = activeChofer(catalogos, request.choferId, 'Foranea');
		const transportista: Transportista = activeRecord(
			catalogos.transportistas,
			request.transportistaId,
			'transportista',
		);
		const requiredHeaders = [
			'FOLIO',
			'TRANSPORTISTA',
			'TIENDA',
			'FECHA',
			'CHOFER',
			'CAJAS PLASTICO',
			'CAJAS CARTON',
			'BOLSAS',
			'TAMBOS',
			'ROLLOS',
			'ATADOS',
			'SOBRES',
			'TRASLADOS',
			'PEDIDOS CLIENTES',
			'PAPELERIA',
			'PLACAS',
			'TOTAL DE BULTOS',
			'RECIBE',
		];
		const headers = await getValidatedSheetHeaders(SHEET_NAME_SALIDAS_FORANEAS, requiredHeaders);

		return withNextFolio('foraneas', async (folio) => {
			const values = {
				FOLIO: folio,
				TRANSPORTISTA: transportista.nombre,
				TIENDA: tienda.nombre,
				FECHA: request.fecha,
				CHOFER: chofer.nombre,
				AYUDANTE: '',
				'CAJAS PLASTICO': asCell(request.materiales.plastico),
				'CAJAS CARTON': asCell(request.materiales.carton),
				BOLSAS: asCell(request.materiales.bolsas),
				TAMBOS: asCell(request.materiales.tambos),
				ROLLOS: asCell(request.materiales.rollos),
				ATADOS: asCell(request.materiales.atados),
				SOBRES: joinFields(request.sobres),
				TRASLADOS: joinFields(request.traslados),
				'PEDIDOS CLIENTES': joinFields(request.pedidos),
				PAPELERIA: joinFields(request.papeleria),
				NOMINA: '',
				'TOTAL DE BULTOS': asCell(request.bultos),
				NOTAS: '',
				MARCHAMO: '',
				PLACAS: request.placas,
				RECIBE: request.recibe,
			};
			await appendGoogleSheetRowByHeader(SHEET_NAME_SALIDAS_FORANEAS, headers, values);
			return response('foraneas', folio);
		});
	});
}
