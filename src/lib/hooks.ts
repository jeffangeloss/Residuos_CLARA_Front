/**
 * React Hooks for API operations
 * Provides loading, error, and data states for API calls
 */

import { useState, useCallback, useEffect } from 'react';
import {
  clasificarResiduos,
  verificarCompatibilidad,
  obtenerBenchmarkHistorico,
  exportarDeclaracion,
  exportarTraslado,
  obtenerEtiquetaPDF,
  descargarEtiqueta,
  descargarExcel,
  ApiError,
} from './api';
import { EntradaResiduo, Resultado, Veredicto } from './tipos';

// ============================================================================
// Generic Hook Type Definitions
// ============================================================================

export interface UseApiState<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
}

// ============================================================================
// useClasificacion Hook
// ============================================================================

/**
 * Hook for classifying waste
 * Usage:
 *   const { data, loading, error, clasificar } = useClasificacion();
 *   const resultado = await clasificar(entrada);
 */
export function useClasificacion() {
  const [state, setState] = useState<UseApiState<Resultado>>({
    data: null,
    loading: false,
    error: null,
  });

  const clasificar = useCallback(async (entrada: EntradaResiduo) => {
    setState({ data: null, loading: true, error: null });
    try {
      const resultado = await clasificarResiduos(entrada);
      setState({ data: resultado, loading: false, error: null });
      return resultado;
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setState({ data: null, loading: false, error });
      throw error;
    }
  }, []);

  return { ...state, clasificar };
}

// ============================================================================
// useCompatibilidad Hook
// ============================================================================

export interface CompatibilidadResultado {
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
 * Hook for checking waste compatibility
 * Usage:
 *   const { data, loading, error, verificar } = useCompatibilidad();
 *   const resultado = await verificar(['ÁCIDO', 'BASE']);
 */
export function useCompatibilidad() {
  const [state, setState] = useState<UseApiState<CompatibilidadResultado>>({
    data: null,
    loading: false,
    error: null,
  });

  const verificar = useCallback(async (grupos: string[]) => {
    setState({ data: null, loading: true, error: null });
    try {
      const resultado = await verificarCompatibilidad(grupos);
      setState({
        data: resultado as CompatibilidadResultado,
        loading: false,
        error: null,
      });
      return resultado;
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setState({ data: null, loading: false, error });
      throw error;
    }
  }, []);

  return { ...state, verificar };
}

// ============================================================================
// useBenchmark Hook
// ============================================================================

export interface BenchmarkResultado {
  total_registros: number;
  procesados_correctamente: number;
  en_evaluacion: number;
  errores: string[];
  [key: string]: any;
}

/**
 * Hook for fetching historical benchmark data
 * Usage:
 *   const { data, loading, error, fetch } = useBenchmark();
 *   useEffect(() => { fetch(); }, []);
 */
export function useBenchmark() {
  const [state, setState] = useState<UseApiState<BenchmarkResultado>>({
    data: null,
    loading: false,
    error: null,
  });

  const fetch = useCallback(async () => {
    setState({ data: null, loading: true, error: null });
    try {
      const resultado = await obtenerBenchmarkHistorico();
      setState({ data: resultado, loading: false, error: null });
      return resultado;
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setState({ data: null, loading: false, error });
      throw error;
    }
  }, []);

  return { ...state, fetch };
}

// ============================================================================
// useExportarDeclaracion Hook
// ============================================================================

/**
 * Hook for exporting declaration Excel file
 * Usage:
 *   const { loading, error, exportar } = useExportarDeclaracion();
 *   await exportar(8, 2024, ['residuo-1', 'residuo-2']);
 */
export function useExportarDeclaracion() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const exportar = useCallback(
    async (periodMonth: number, periodYear: number, residuoIds?: string[]) => {
      setLoading(true);
      setError(null);
      try {
        const blob = await exportarDeclaracion(periodMonth, periodYear, residuoIds);
        await descargarExcel(
          blob,
          `Declaracion-${periodYear}-${String(periodMonth).padStart(2, '0')}.xlsx`
        );
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        setError(error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return { loading, error, exportar };
}

// ============================================================================
// useExportarTraslado Hook
// ============================================================================

/**
 * Hook for exporting transfer document
 * Usage:
 *   const { loading, error, exportar } = useExportarTraslado();
 *   await exportar(['residuo-1', 'residuo-2'], 'Transportista XYZ');
 */
export function useExportarTraslado() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const exportar = useCallback(async (residuoIds: string[], transportista: string) => {
    setLoading(true);
    setError(null);
    try {
      const blob = await exportarTraslado(residuoIds, transportista);
      await descargarExcel(blob, `Traslado-${Date.now()}.xlsx`);
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  return { loading, error, exportar };
}

// ============================================================================
// useEtiquetaPDF Hook
// ============================================================================

/**
 * Hook for downloading waste label PDF
 * Usage:
 *   const { loading, error, descargar } = useEtiquetaPDF();
 *   await descargar('residuo-123');
 */
export function useEtiquetaPDF() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const descargar = useCallback(async (idResiduo: string) => {
    setLoading(true);
    setError(null);
    try {
      await descargarEtiqueta(idResiduo);
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  return { loading, error, descargar };
}

// ============================================================================
// useClasificacionConReintentos Hook
// ============================================================================

/**
 * Hook for classifying with automatic retry logic
 * Usage:
 *   const { data, loading, error, clasificar } = useClasificacionConReintentos({
 *     maxReintentos: 5,
 *     delayMs: 2000,
 *   });
 */
export interface UseClasificacionConReintentosOptions {
  maxReintentos?: number;
  delayMs?: number;
}

export function useClasificacionConReintentos(
  options: UseClasificacionConReintentosOptions = {}
) {
  const [state, setState] = useState<UseApiState<Resultado>>({
    data: null,
    loading: false,
    error: null,
  });
  const [intento, setIntento] = useState(0);

  const clasificar = useCallback(
    async (entrada: EntradaResiduo) => {
      setState({ data: null, loading: true, error: null });
      setIntento(0);

      const maxReintentos = options.maxReintentos || 3;
      const delayMs = options.delayMs || 1000;

      for (let i = 0; i < maxReintentos; i++) {
        try {
          setIntento(i + 1);
          const resultado = await clasificarResiduos(entrada);
          setState({ data: resultado, loading: false, error: null });
          return resultado;
        } catch (err) {
          if (i === maxReintentos - 1) {
            const error = err instanceof Error ? err : new Error(String(err));
            setState({ data: null, loading: false, error });
            throw error;
          }
          await new Promise(resolve => setTimeout(resolve, delayMs));
        }
      }
    },
    [options]
  );

  return { ...state, clasificar, intento };
}

// ============================================================================
// Hook exports summary
// ============================================================================

export const hooks = {
  useClasificacion,
  useCompatibilidad,
  useBenchmark,
  useExportarDeclaracion,
  useExportarTraslado,
  useEtiquetaPDF,
  useClasificacionConReintentos,
};

export default hooks;
