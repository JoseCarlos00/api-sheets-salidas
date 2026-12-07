import { TipoSalida } from './folios.model.js';

export interface SalidaBase {
	requestId: string;
	fecha: string; // YYYY-MM-DD
	choferId: string;
}

export type CuatroCampos = [string, string, string, string];

export interface SalidaForaneaRequest extends SalidaBase {
	transportistaId: string;
	destinoClave: string;

	materiales: {
		plastico: number;
		carton: number;
		bolsas: number;
		tambos: number;
		rollos: number;
		atados: number;
	};

	sobres: CuatroCampos;
	traslados: CuatroCampos;
	pedidos: CuatroCampos;
	papeleria: CuatroCampos;

	placas: string;
	bultos: number;
	recibe: string;
}


export interface SalidaRegistradaResponse {
	registroId: string;
	tipo: TipoSalida;
	folio: string;
	fechaRegistro: string;
}


export interface SalidaLocalesRequest extends SalidaBase {
	destinoClave: string;
	camionId: string;
	ayudante: string;

	materiales: {
		plastico: number;
		carton: number;
		bolsas: number;
		atados: number;
	};

	sobres: CuatroCampos;
	traslados: CuatroCampos;
	pedidos: CuatroCampos;
	papeleria: CuatroCampos;

	nomina: boolean;
	bultos: number;
	notas: string;
	marchamo: string;
}


/**
{
  "success": true,
  "data": {
    "registroId": "REG-00001",
    "tipo": "locales",
    "folio": "L-00126",
    "fechaRegistro": "2026-12-07T17:00:00.000Z"
  },
  "message": "Salida registrada correctamente"
}
 */


/**
{
  "requestId": "a7f3d921-...",
  "fecha": "2026-12-07",
  "choferId": "CH001",
  "destinoClave": "400",
  "camion": "CAMION-01",
  "ayudante": "Pedro López",
  "materiales": {
    "plastico": 10,
    "carton": 5,
    "bolsas": 2,
    "atados": 3
  },
  "sobres": ["ABC", "", "", ""],
  "traslados": ["TR001", "TR002", "", ""],
  "pedidos": ["PED001", "", "", ""],
  "papeleria": ["", "", "", ""],
  "nomina": true,
  "bultos": 15,
  "notas": "Entrega especial",
  "marchamo": "M-12345"
}
 */
