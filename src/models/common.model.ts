export interface ApiSuccess<T> {
	success: true;
	data: T;
	message?: string;
}

export interface ApiFailure {
	success: false;
	error: {
		code: string;
		message: string;
		details?: unknown;
	};
}

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

/** 
{
  "success": true,
  "data": {},
  "message": "Operación realizada correctamente"
}

{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "El chofer seleccionado no está activo."
  }
}
 */

/**
Código	Uso
200	Consulta exitosa
201	Registro creado
400	Datos incorrectos
401	No autenticado
404	Recurso no encontrado
409	Conflicto o duplicidad
500	Error interno del backend
503	Google Sheets no disponible
 */
