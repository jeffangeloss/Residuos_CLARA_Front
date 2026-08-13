/**
 * CLARA+ API Client
 * TypeScript client for communicating with the FastAPI backend
 */

import { EntradaResiduo, EstadoFisico, ModoMedicion, Origen, Resultado, Unidad, Veredicto } from './tipos';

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
 * Classification request format for backend
 */
interface ClasificacionRequest {
  dependencia: string;
  laboratorio: string;
  actividad: string;
  origen: string;
  responsable: string;
  elaborado_por?: string;
  fecha: string;
  descripcion: string;
  insumos: string[];
  estado_fisico: string;
  peso_bruto_g?: number;
  tara_g: number;
  cantidad?: number;
  unidad?: Unidad;
  ph?: number;
  foto_url?: string;
  es_punzocortante: boolean;
  es_biologico: boolean;
  es_aerosol: boolean;
  es_envase_vacio: boolean;
  desconocido: boolean;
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

/** Un residuo declarado dentro de un registro ya abierto. */
export interface ResiduoDeRegistro {
  actividad: string;
  origen: Origen;
  /** Responsable de la generación de este residuo, no el encargado del laboratorio. */
  responsable: string;
  /** Si se omite, se usa la fecha del registro. */
  fecha?: string;
  descripcion: string;
  insumos: string[];
  estadoFisico: EstadoFisico;
  pesoBrutoG?: number;
  taraG?: number;
  cantidad?: number;
  unidad?: Unidad;
  ph?: number;
  fotoUrl?: string;
  esPunzocortante?: boolean;
  esBiologico?: boolean;
  esAerosol?: boolean;
  esEnvaseVacio?: boolean;
  desconocido?: boolean;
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

/**
 * Convert frontend EntradaResiduo to backend ClasificacionRequest
 */
function convertToBackendRequest(entrada: EntradaResiduo): ClasificacionRequest {
  // El peso bruto y la tara viajan crudos, en gramos, tal como se midieron en
  // balanza. El backend es el único lugar donde se resta la tara y se convierte
  // a kilogramos. Antes se enviaba aquí el peso ya neto, de modo que el backend
  // volvía a descontar la tara y el peso declarado quedaba subestimado.
  const taraG = entrada.taraG || 0;

  return {
    dependencia: entrada.dependencia,
    laboratorio: entrada.laboratorio,
    actividad: entrada.actividad,
    origen: entrada.origen,
    responsable: entrada.responsable,
    elaborado_por: entrada.elaboradoPor,
    fecha: entrada.fecha,
    descripcion: entrada.descripcion,
    insumos: entrada.insumos,
    estado_fisico: entrada.estadoFisico,
    peso_bruto_g: entrada.pesoBrutoG,
    tara_g: taraG,
    cantidad: entrada.cantidad,
    unidad: entrada.unidad,
    ph: entrada.ph,
    foto_url: entrada.fotoUrl,
    es_punzocortante: entrada.esPunzocortante || false,
    es_biologico: entrada.esBiologico || false,
    es_aerosol: entrada.esAerosol || false,
    es_envase_vacio: entrada.esEnvaseVacio || false,
    desconocido: entrada.desconocido || false,
  };
}

/**
 * Convert backend result to frontend Resultado type
 */
function convertToFrontendResult(backend: ClasificacionResultado, entrada: EntradaResiduo): Resultado {
  // Note: This is a simplified conversion. You may need to adjust based on actual category data
  return {
    idResiduo: backend.id_residuo,
    nombre: backend.nombre_normalizado,
    categoria: {
      id: backend.categoria_id as any,
      n: 0, // Would need to map from backend
      nombre: backend.categoria_nombre,
      caracteristica: backend.caracteristica_principal as any,
      grupo: backend.grupo_compatibilidad as any,
      noAlmacenarCon: backend.no_mezclar_con.join(', '),
      envase: backend.envase_recomendado,
      declaracion: backend.clase_declaracion_sunat as any,
      basilea: backend.clase_basilea,
      nota: '',
      formaNombre: backend.nombre_normalizado,
    },
    caracteristica: backend.caracteristica_principal as any,
    declaracion: backend.clase_declaracion_sunat as any,
    basilea: backend.clase_basilea,
    grupo: backend.grupo_compatibilidad as any,
    noMezclarCon: backend.no_mezclar_con,
    envase: backend.envase_recomendado,
    observaciones: backend.observaciones,
    confianza: backend.confianza as any,
    narrativa: backend.narrativa,
    pictogramas: backend.pictogramas_ghs as any,
    escalar: backend.escalar_csbqr,
    fecha: backend.fecha || entrada.fecha,
    cantidad: backend.cantidad,
    unidad: backend.unidad,
    modoMedicion: backend.modo_medicion,
    laboratorio: entrada.laboratorio,
    dependencia: entrada.dependencia,
    responsable: entrada.responsable,
  };
}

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
 * Classify a waste stream
 * POST /api/v1/clasificar
 */
export async function clasificarResiduos(entrada: EntradaResiduo): Promise<Resultado> {
  const backendRequest = convertToBackendRequest(entrada);

  const response = await fetch(`${API_BASE_URL}/api/v1/clasificar`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(backendRequest),
  });

  const resultado = await handleResponse<ClasificacionResultado>(response);
  return convertToFrontendResult(resultado, entrada);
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

/**
 * Open a declaration visit.
 * POST /api/v1/registros
 *
 * Contra el código devuelto se declaran después todos los residuos. Es lo que
 * sustituye al circuito de dos formularios encadenados por correo.
 */
export async function abrirRegistro(datos: {
  dependencia: string;
  laboratorio: string;
  responsableEncargado: string;
  fecha: string;
  elaboradoPor?: string;
  telefonoContacto?: string;
  comentariosGenerales?: string;
}): Promise<Registro> {
  const response = await fetch(`${API_BASE_URL}/api/v1/registros`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      dependencia: datos.dependencia,
      laboratorio: datos.laboratorio,
      responsable_encargado: datos.responsableEncargado,
      fecha: datos.fecha,
      elaborado_por: datos.elaboradoPor,
      telefono_contacto: datos.telefonoContacto,
      comentarios_generales: datos.comentariosGenerales,
    }),
  });
  return handleResponse<Registro>(response);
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
 * Declare one waste container inside an open visit.
 * POST /api/v1/registros/{id}/residuos
 */
export async function declararResiduo(
  idRegistro: string,
  residuo: ResiduoDeRegistro
): Promise<Resultado> {
  const response = await fetch(`${API_BASE_URL}/api/v1/registros/${idRegistro}/residuos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      actividad: residuo.actividad,
      origen: residuo.origen,
      responsable: residuo.responsable,
      fecha: residuo.fecha,
      descripcion: residuo.descripcion,
      insumos: residuo.insumos,
      estado_fisico: residuo.estadoFisico,
      peso_bruto_g: residuo.pesoBrutoG,
      tara_g: residuo.taraG ?? 0,
      cantidad: residuo.cantidad,
      unidad: residuo.unidad,
      ph: residuo.ph,
      foto_url: residuo.fotoUrl,
      es_punzocortante: residuo.esPunzocortante ?? false,
      es_biologico: residuo.esBiologico ?? false,
      es_aerosol: residuo.esAerosol ?? false,
      es_envase_vacio: residuo.esEnvaseVacio ?? false,
      desconocido: residuo.desconocido ?? false,
    }),
  });
  const resultado = await handleResponse<ClasificacionResultado>(response);
  return convertToFrontendResult(resultado, {
    dependencia: '', laboratorio: '', actividad: residuo.actividad,
    origen: residuo.origen, responsable: residuo.responsable,
    fecha: residuo.fecha ?? '', descripcion: residuo.descripcion,
    insumos: residuo.insumos, estadoFisico: residuo.estadoFisico,
    pesoBrutoG: residuo.pesoBrutoG,
  });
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
// Batch Operations
// ============================================================================

/**
 * Classify multiple waste streams in parallel
 */
export async function clasificarMultiples(
  entradas: EntradaResiduo[]
): Promise<Resultado[]> {
  const promises = entradas.map(entrada => clasificarResiduos(entrada));
  return Promise.all(promises);
}

/**
 * Classify with retry logic
 */
export async function clasificarConReintentos(
  entrada: EntradaResiduo,
  maxReintentos: number = 3,
  delayMs: number = 1000
): Promise<Resultado> {
  let ultimoError: Error | null = null;

  for (let intento = 0; intento < maxReintentos; intento++) {
    try {
      return await clasificarResiduos(entrada);
    } catch (error) {
      ultimoError = error as Error;
      if (intento < maxReintentos - 1) {
        await new Promise(resolve => setTimeout(resolve, delayMs));
      }
    }
  }

  throw ultimoError;
}

// ============================================================================
// Export Summary
// ============================================================================

export const api = {
  // Core endpoints
  healthCheck,
  clasificarResiduos,
  verificarCompatibilidad,
  obtenerBenchmarkHistorico,

  // Export endpoints
  exportarDeclaracion,
  exportarTraslado,
  obtenerEtiquetaPDF,
  descargarEtiqueta,
  descargarExcel,

  // Batch operations
  clasificarMultiples,
  clasificarConReintentos,

  // Utilities
  ApiError,
};

export default api;
