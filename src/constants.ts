const LIMIT_ROWS_SEARCH = 350;
export const SPREAD_SHEET_ID = '1yr9XVdFdIVUYR10iBd4YGGJGuj127112w4zk0oKkid0' as const;

export const SHEET_NAME_FOLIOS = 'FOLIOS' as const;
export const FOLIOS_RANGE = `${SHEET_NAME_FOLIOS}!A2:C${50}` as const;

export const SHEET_NAME_CHOFERES = 'CHOFERES' as const;
export const CHOFERES_RANGE = `${SHEET_NAME_CHOFERES}!A2:D${LIMIT_ROWS_SEARCH + 1}` as const;

export const SHEET_NAME_TIENDAS = 'TIENDAS' as const;
export const TIENDAS_RANGE = `${SHEET_NAME_TIENDAS}!A2:D${LIMIT_ROWS_SEARCH + 1}` as const;

export const SHEET_NAME_TRANSPORTISTAS = 'TRANSPORTISTAS' as const;
export const TRANSPORTISTAS_RANGE = `${SHEET_NAME_TRANSPORTISTAS}!A2:C${LIMIT_ROWS_SEARCH + 1}` as const;

export const SHEET_NAME_CAMIONES = 'CAMIONES' as const;
export const CAMIONES_RANGE = `${SHEET_NAME_CAMIONES}!A2:C${LIMIT_ROWS_SEARCH + 1}` as const;

export const SHEET_NAME_SALIDAS_LOCALES = 'S_LOCALES' as const;
export const SHEET_NAME_SALIDAS_FORANEAS = 'S_FORANEAS' as const;
