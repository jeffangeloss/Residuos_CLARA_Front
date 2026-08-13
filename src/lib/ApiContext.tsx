/**
 * API Context Provider
 * Global state management for API operations across the app
 */

'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import { EntradaResiduo, Resultado } from './tipos';
import { clasificarResiduos, ApiError } from './api';

// ============================================================================
// Type Definitions
// ============================================================================

export interface ApiContextType {
  // State
  currentResultado: Resultado | null;
  clasificacionHistory: Resultado[];
  isLoading: boolean;
  error: ApiError | null;

  // Actions
  clasificar: (entrada: EntradaResiduo) => Promise<Resultado>;
  clearError: () => void;
  clearHistory: () => void;
  setCurrentResultado: (resultado: Resultado | null) => void;
}

// ============================================================================
// Context Creation
// ============================================================================

const ApiContext = createContext<ApiContextType | undefined>(undefined);

// ============================================================================
// Provider Component
// ============================================================================

/**
 * API Context Provider
 * Wrap your app with this to provide global API state
 *
 * Usage:
 *   <ApiProvider>
 *     <YourApp />
 *   </ApiProvider>
 */
export function ApiProvider({ children }: { children: React.ReactNode }) {
  const [currentResultado, setCurrentResultado] = useState<Resultado | null>(null);
  const [clasificacionHistory, setClasificacionHistory] = useState<Resultado[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const clasificar = useCallback(async (entrada: EntradaResiduo): Promise<Resultado> => {
    setIsLoading(true);
    setError(null);

    try {
      const resultado = await clasificarResiduos(entrada);

      // Update state
      setCurrentResultado(resultado);
      setClasificacionHistory(prev => [resultado, ...prev]);
      setIsLoading(false);

      return resultado;
    } catch (err) {
      const apiError = err instanceof ApiError ? err : new ApiError(500, String(err));
      setError(apiError);
      setIsLoading(false);
      throw apiError;
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const clearHistory = useCallback(() => {
    setClasificacionHistory([]);
    setCurrentResultado(null);
  }, []);

  const value: ApiContextType = {
    currentResultado,
    clasificacionHistory,
    isLoading,
    error,
    clasificar,
    clearError,
    clearHistory,
    setCurrentResultado,
  };

  return <ApiContext.Provider value={value}>{children}</ApiContext.Provider>;
}

// ============================================================================
// Hook to Use Context
// ============================================================================

/**
 * Use the API context
 * Must be called from within ApiProvider
 *
 * Usage:
 *   const { clasificar, currentResultado, isLoading } = useApi();
 */
export function useApi(): ApiContextType {
  const context = useContext(ApiContext);

  if (!context) {
    throw new Error('useApi must be used within <ApiProvider>');
  }

  return context;
}

/**
 * Selector hook for current result
 */
export function useCurrentResultado(): Resultado | null {
  const { currentResultado } = useApi();
  return currentResultado;
}

/**
 * Selector hook for history
 */
export function useClasificacionHistory(): Resultado[] {
  const { clasificacionHistory } = useApi();
  return clasificacionHistory;
}

/**
 * Selector hook for loading state
 */
export function useApiLoading(): boolean {
  const { isLoading } = useApi();
  return isLoading;
}

/**
 * Selector hook for error state
 */
export function useApiError(): ApiError | null {
  const { error } = useApi();
  return error;
}
