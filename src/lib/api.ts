/**
 * CLARA+ API Client
 * TypeScript client for communicating with the FastAPI backend
 */

import { ModoMedicion, Unidad, Veredicto } from './tipos';

// Este cliente es el del panel del CSBQR: consulta, exporta e imprime.
// No expone funciones de alta de residuos a propósito. Declarar es tarea de
// la app móvil, que es donde están la balanza, la cámara y el envase.
// Mantener aquí un segundo camino de captura fue el origen de que web y móvil
// declararan pesos distintos para la misma medición.

// ============================================================================
// Configuration
// ============================================================================

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// ============================================================================
// Type Definitions
// ============================================================================

/**
 * Backend response wrapper format
 */
interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  timestamp?: string;
}


/**
 * Classification result from backend
 */
interface ClasificacionResultado {
  id_residuo: string;
  nombre_normalizado: string;
  categoria_id: string;
  categoria_nombre: string;
  caracteristica_principal: string;
  clase_declaracion_sunat: string;
  clase_basilea: string;
  grupo_compatibilidad: string;
  no_mezclar_con: string[];
  envase_recomendado: string;
  cantidad: number;
  unidad: Unidad;
  modo_medicion: ModoMedicion;
  peso_neto_g?: number | null;
  confianza: string;
  observaciones: string[];
  pictogramas_ghs: string[];
  escalar_csbqr: boolean;
  narrativa: string;
  fecha?: string;
}

/**
 * Compatibility check result
 */
interface CompatibilidadResultado {
  veredicto: Veredicto;
  conflictos?: Array<{
    a: string;
    b: string;
    veredicto: string;
    razon: string;
  }>;
  razon?: string;
}

/**
 * Benchmark/historical data report
 */
interface BenchmarkResultado {
  total_registros: number;
  procesados_correctamente: number;
  en_evaluacion: number;
  errores: string[];
  [key: string]: any;
}

/** Ciclo de vida del residuo, definido por el backend. */
export type EstadoResiduo =
  | 'GENERADO'
  | 'EN_TRASLADO'
  | 'ALMACENADO'
  | 'DISPUESTO'
  | 'EN_EVALUACION';

/**
 * Cabecera de una visita de declaración. Agrupa los residuos declarados juntos
 * y evita repetir dependencia, laboratorio y responsable en cada envase.
 */
export interface Registro {
  id_registro: string;
  dependencia?: string;
  laboratorio?: string;
  responsable_encargado: string;
  elaborado_por?: string | null;
  fecha: string;
  telefono_contacto?: string | null;
  comentarios_generales?: string | null;
  total_residuos: number;
  creado_en?: string;
  residuos?: DeclaracionResumen[];
}


export interface DeclaracionResumen {
  id_residuo: string;
  /** Código legible del formato oficial (DDMMAAAA-ESTADO-NNN). */
  codigo_formato?: string | null;
  id_registro?: string | null;
  responsable_encargado?: string | null;
  elaborado_por?: string | null;
  dependencia?: string;
  laboratorio?: string;
  actividad?: string;
  fecha?: string;
  descripcion?: string;
  nombre_normalizado?: string;
  insumos?: string[];
  pictogramas_ghs?: string[];
  observaciones?: string[];
  cantidad?: number;
  unidad?: Unidad;
  modo_medicion?: ModoMedicion;
  /** Solo tiene valor cuando la cantidad es una masa en kilogramos. */
  peso_neto_kg?: number | null;
  categoria_nombre?: string;
  grupo_compatibilidad?: string;
  clase_sunat?: string;
  clase_basilea?: string;
  confianza?: string;
  estado?: EstadoResiduo;
  escalar_csbqr?: boolean;
  creado_en?: string;
}

/** Filtros del historial (RF-08). `month` requiere `year`. */
export interface FiltrosDeclaraciones {
  month?: number;
  year?: number;
  laboratorio?: string;
  categoriaId?: string;
  estado?: EstadoResiduo;
  escalarCsbqr?: boolean;
  limit?: number;
  offset?: number;
}

export interface MovimientoKardex {
  id: number;
  tipo_movimiento: 'ENTRADA' | 'SALIDA' | 'TRANSFERENCIA' | 'AJUSTE';
  motivo: string;
  cantidad_g: number;
  laboratorio_origen?: string | null;
  laboratorio_destino?: string | null;
  registrado_por: string;
  registrado_en: string;
  observacion?: string | null;
}

export interface KardexResiduo {
  id_residuo: string;
  estado: EstadoResiduo;
  movimientos: MovimientoKardex[];
}

// ============================================================================
// Error Handling
// ============================================================================

export class ApiError extends Error {
  constructor(
    public status: number,
    public message: string,
    public data?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * Parse response and throw error if needed
 */
async function handleResponse<T>(response: Response): Promise<T> {
  const data = await response.json();

  if (!response.ok) {
    throw new ApiError(
      response.status,
      data.message || `HTTP ${response.status}`,
      data
    );
  }

  if (!data.success) {
    throw new ApiError(
      response.status,
      data.message || 'API returned success=false',
      data
    );
  }

  return data.data as T;
}

// ============================================================================
// Utility Functions
// ============================================================================



// ============================================================================
// API Endpoints
// ============================================================================

/**
 * Health check endpoint
 */
export async function healthCheck(): Promise<{ status: string }> {
  const response = await fetch(`${API_BASE_URL}/health`);
  return handleResponse(response);
}


/**
 * Get persisted declarations for dashboard and collection-point selection.
 * GET /api/v1/declaraciones
 *
 * Sin filtros devuelve la primera página del historial, de lo más reciente a
 * lo más antiguo.
 */
export async function obtenerDeclaraciones(
  filtros: FiltrosDeclaraciones = {}
): Promise<DeclaracionResumen[]> {
  const params = new URLSearchParams();
  if (filtros.month !== undefined) params.set('month', String(filtros.month));
  if (filtros.year !== undefined) params.set('year', String(filtros.year));
  if (filtros.laboratorio) params.set('laboratorio', filtros.laboratorio);
  if (filtros.categoriaId) params.set('categoria_id', filtros.categoriaId);
  if (filtros.estado) params.set('estado', filtros.estado);
  if (filtros.escalarCsbqr !== undefined) {
    params.set('escalar_csbqr', String(filtros.escalarCsbqr));
  }
  if (filtros.limit !== undefined) params.set('limit', String(filtros.limit));
  if (filtros.offset !== undefined) params.set('offset', String(filtros.offset));

  const query = params.toString();
  const response = await fetch(
    `${API_BASE_URL}/api/v1/declaraciones${query ? `?${query}` : ''}`,
    { method: 'GET', headers: { 'Content-Type': 'application/json' } }
  );
  return handleResponse<DeclaracionResumen[]>(response);
}

/** Mark a persisted declaration for CSBQR review. */
export async function escalarAlCSBQR(idResiduo: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/v1/declaraciones/${idResiduo}/escalar`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });
  await handleResponse<{ id_residuo: string; escalar_csbqr: boolean }>(response);
}


/** GET /api/v1/registros */
export async function obtenerRegistros(
  filtros: { month?: number; year?: number; laboratorio?: string; limit?: number; offset?: number } = {}
): Promise<Registro[]> {
  const params = new URLSearchParams();
  if (filtros.month !== undefined) params.set('month', String(filtros.month));
  if (filtros.year !== undefined) params.set('year', String(filtros.year));
  if (filtros.laboratorio) params.set('laboratorio', filtros.laboratorio);
  if (filtros.limit !== undefined) params.set('limit', String(filtros.limit));
  if (filtros.offset !== undefined) params.set('offset', String(filtros.offset));

  const query = params.toString();
  const response = await fetch(
    `${API_BASE_URL}/api/v1/registros${query ? `?${query}` : ''}`,
    { method: 'GET', headers: { 'Content-Type': 'application/json' } }
  );
  return handleResponse<Registro[]>(response);
}

/** GET /api/v1/registros/{id} — cabecera con todos sus residuos. */
export async function obtenerRegistro(idRegistro: string): Promise<Registro> {
  const response = await fetch(`${API_BASE_URL}/api/v1/registros/${idRegistro}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });
  return handleResponse<Registro>(response);
}


/**
 * Advance the waste lifecycle, recording the matching kardex movement.
 * POST /api/v1/declaraciones/{id}/estado
 *
 * El backend rechaza con 409 las transiciones que el ciclo de vida no
 * contempla (por ejemplo, pasar de GENERADO directo a DISPUESTO).
 */
export async function cambiarEstadoResiduo(
  idResiduo: string,
  estadoDestino: EstadoResiduo,
  registradoPor: string,
  opciones: { laboratorioDestino?: string; observacion?: string } = {}
): Promise<{ estado_anterior: EstadoResiduo; estado: EstadoResiduo; movimiento: MovimientoKardex }> {
  const response = await fetch(`${API_BASE_URL}/api/v1/declaraciones/${idResiduo}/estado`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      estado_destino: estadoDestino,
      registrado_por: registradoPor,
      laboratorio_destino: opciones.laboratorioDestino,
      observacion: opciones.observacion,
    }),
  });
  return handleResponse(response);
}

/**
 * Chain of custody for a waste record.
 * GET /api/v1/declaraciones/{id}/kardex
 */
export async function obtenerKardex(idResiduo: string): Promise<KardexResiduo> {
  const response = await fetch(`${API_BASE_URL}/api/v1/declaraciones/${idResiduo}/kardex`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });
  return handleResponse<KardexResiduo>(response);
}

/**
 * Check compatibility between waste groups at collection point
 * POST /api/v1/acopio/verificar
 */
export async function verificarCompatibilidad(grupos: string[]): Promise<CompatibilidadResultado> {
  const response = await fetch(`${API_BASE_URL}/api/v1/acopio/verificar`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(grupos),
  });

  return handleResponse<CompatibilidadResultado>(response);
}

/**
 * Get historical benchmark data
 * GET /api/v1/historico/benchmark
 */
export async function obtenerBenchmarkHistorico(): Promise<BenchmarkResultado> {
  const response = await fetch(`${API_BASE_URL}/api/v1/historico/benchmark`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  return handleResponse<BenchmarkResultado>(response);
}

/**
 * Generate Excel export for declaration
 * GET /api/v1/exportar/declaracion
 */
export async function exportarDeclaracion(
  periodMonth: number,
  periodYear: number,
  residuoIds?: string[]
): Promise<Blob> {
  const params = new URLSearchParams({
    month: periodMonth.toString(),
    year: periodYear.toString(),
  });

  if (residuoIds?.length) {
    residuoIds.forEach(id => params.append('residuo_id', id));
  }

  const response = await fetch(
    `${API_BASE_URL}/api/v1/exportar/declaracion?${params}`,
    {
      method: 'GET',
    }
  );

  if (!response.ok) {
    throw new ApiError(response.status, 'Error exporting declaration');
  }

  return response.blob();
}

/**
 * Generate transfer document (Traslado)
 * GET /api/v1/exportar/traslado
 */
export async function exportarTraslado(
  residuoIds: string[],
  transportista: string
): Promise<Blob> {
  const params = new URLSearchParams({
    transportista,
  });

  residuoIds.forEach(id => params.append('residuo_id', id));

  const response = await fetch(
    `${API_BASE_URL}/api/v1/exportar/traslado?${params}`,
    {
      method: 'GET',
    }
  );

  if (!response.ok) {
    throw new ApiError(response.status, 'Error exporting transfer document');
  }

  return response.blob();
}

/**
 * Get printable label with QR code as PDF
 * GET /api/v1/etiqueta/{id}/pdf
 */
export async function obtenerEtiquetaPDF(idResiduo: string): Promise<Blob> {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/etiqueta/${idResiduo}/pdf`,
    {
      method: 'GET',
    }
  );

  if (!response.ok) {
    throw new ApiError(response.status, 'Error fetching label PDF');
  }

  return response.blob();
}

/**
 * Download label PDF as file
 */
export async function descargarEtiqueta(idResiduo: string, nombreArchivo?: string): Promise<void> {
  const blob = await obtenerEtiquetaPDF(idResiduo);
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = nombreArchivo || `etiqueta-${idResiduo}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

/**
 * Download Excel export as file
 */
export async function descargarExcel(
  blob: Blob,
  nombreArchivo: string
): Promise<void> {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = nombreArchivo;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

// ============================================================================
// Export Summary
// ============================================================================

export const api = {
  // Core endpoints
  healthCheck,
  verificarCompatibilidad,
  obtenerBenchmarkHistorico,

  // Export endpoints
  exportarDeclaracion,
  exportarTraslado,
  obtenerEtiquetaPDF,
  descargarEtiqueta,
  descargarExcel,

  // Utilities
  ApiError,
};

export default api;
