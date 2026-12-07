export type Estatus = 'Activo' | 'Inactivo';

export interface Chofer {
	id: string;
	nombre: string;
	tipo: 'Locales' | 'Foraneas';
	estatus: Estatus;
}

export interface Transportista {
	id: string;
	nombre: string;
	estatus: Estatus;
}

export interface Tienda {
	clave: string;
	nombre: string;
	estatus: Estatus;
}

export interface Camion {
	id: string;
	nombre: string;
	estatus: Estatus;
}

export interface CatalogosResponse {
	choferes: Chofer[];
	transportistas: Transportista[];
	tiendas: Tienda[];
	camiones: Camion[];
}
