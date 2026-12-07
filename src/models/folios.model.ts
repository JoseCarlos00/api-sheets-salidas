export type TipoSalida = 'locales' | 'foraneas';

export interface FolioPreview {
	tipo: TipoSalida;
	folio: string;
}
