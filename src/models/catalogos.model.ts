export type Estatus = 'Activo' | 'Inactivo';

type TipoChofer = 'Local' | 'Foranea';
type TypeTienda = 'Local' | 'Foranea';


export interface Chofer {
	id: string;
	nombre: string;
	tipo: TipoChofer;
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
	tipo: TypeTienda;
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
