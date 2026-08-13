# API Client Documentation - CLARA+ Residuos

Complete guide for using the TypeScript API client to communicate with the FastAPI backend.

## Table of Contents

1. [Setup](#setup)
2. [Core API Functions](#core-api-functions)
3. [React Hooks](#react-hooks)
4. [Context Provider](#context-provider)
5. [Error Handling](#error-handling)
6. [Examples](#examples)
7. [Environment Configuration](#environment-configuration)

---

## Setup

### Prerequisites

- Next.js 16.3+
- React 19.2+
- TypeScript 7.0+
- Backend running at `http://localhost:8000` (configurable)

### Configuration

1. **Environment Variables**

   Create `.env.local` in the frontend root:

   ```
   NEXT_PUBLIC_API_URL=http://localhost:8000
   ```

   Or for production:

   ```
   NEXT_PUBLIC_API_URL=https://api.example.com
   ```

2. **Update `layout.tsx`** (if using Context Provider)

   ```tsx
   import { ApiProvider } from '@/lib/ApiContext';

   export default function RootLayout({
     children,
   }: {
     children: React.ReactNode;
   }) {
     return (
       <html>
         <body>
           <ApiProvider>
             {children}
           </ApiProvider>
         </body>
       </html>
     );
   }
   ```

---

## Core API Functions

Direct API calls without React state management.

### `clasificarResiduos(entrada: EntradaResiduo): Promise<Resultado>`

Classify a waste stream using the backend classifier.

```typescript
import { clasificarResiduos } from '@/lib/api';

const resultado = await clasificarResiduos({
  dependencia: 'Laboratorio de Química',
  laboratorio: 'Lab A',
  actividad: 'Práctica de Síntesis',
  origen: 'Académico',
  responsable: 'Dr. Juan Pérez',
  fecha: '2024-08-12',
  descripcion: 'Residuo de ácido acético',
  insumos: ['ácido acético'],
  estadoFisico: 'Líquido',
  cantidadKg: 0.5,
  taraG: 100,
  ph: 2.5,
  esPunzocortante: false,
  esBiologico: false,
  esAerosol: false,
  esEnvaseVacio: false,
  desconocido: false,
});

console.log(resultado.nombre); // "Ácido Acético (Corrosivo)"
console.log(resultado.confianza); // "Alto"
```

### `verificarCompatibilidad(grupos: string[]): Promise<CompatibilidadResultado>`

Check if waste groups can be stored together.

```typescript
import { verificarCompatibilidad } from '@/lib/api';

const compatibilidad = await verificarCompatibilidad(['ÁCIDO', 'BASE']);

if (compatibilidad.veredicto === 'NUNCA') {
  console.log('PELIGRO:', compatibilidad.conflictos);
} else if (compatibilidad.veredicto === 'SEGREGAR') {
  console.log('Requiere segregación:', compatibilidad.razon);
} else {
  console.log('Residuos compatibles');
}
```

### `obtenerBenchmarkHistorico(): Promise<BenchmarkResultado>`

Get historical data statistics and reclassification results.

```typescript
import { obtenerBenchmarkHistorico } from '@/lib/api';

const benchmark = await obtenerBenchmarkHistorico();
console.log(`Total registros: ${benchmark.total_registros}`);
console.log(`Procesados: ${benchmark.procesados_correctamente}`);
```

### Export Functions

```typescript
import { exportarDeclaracion, exportarTraslado, descargarEtiqueta } from '@/lib/api';

// Export monthly declaration
const declBlob = await exportarDeclaracion(8, 2024, ['residuo-1', 'residuo-2']);
// Downloads automatically after calling descargarExcel

// Export transfer document
const trasladoBlob = await exportarTraslado(['residuo-1'], 'Transportista XYZ');

// Download label PDF
await descargarEtiqueta('residuo-123', 'etiqueta-personalizada.pdf');
```

---

## React Hooks

State-managed hooks for easier component integration.

### `useClasificacion()`

Hook for single classification operation.

```typescript
'use client';

import { useClasificacion } from '@/lib/hooks';
import { EntradaResiduo } from '@/lib/tipos';

export function MiComponente() {
  const { data, loading, error, clasificar } = useClasificacion();

  const handleClassify = async (entrada: EntradaResiduo) => {
    try {
      const resultado = await clasificar(entrada);
      console.log('Resultado:', resultado);
    } catch (err) {
      console.error('Error:', err);
    }
  };

  return (
    <div>
      {loading && <p>Clasificando...</p>}
      {error && <p style={{ color: 'red' }}>Error: {error.message}</p>}
      {data && <p>Clasificado: {data.nombre}</p>}
      <button onClick={() => handleClassify(myEntrada)}>
        Clasificar
      </button>
    </div>
  );
}
```

### `useCompatibilidad()`

Hook for compatibility checking.

```typescript
import { useCompatibilidad } from '@/lib/hooks';

export function CompatibilityChecker() {
  const { data, loading, error, verificar } = useCompatibilidad();

  return (
    <div>
      {data?.veredicto === 'NUNCA' && (
        <div style={{ color: 'red' }}>
          ⚠️ Residuos incompatibles - Nunca juntar
        </div>
      )}
      <button onClick={() => verificar(['ÁCIDO', 'BASE'])}>
        Verificar
      </button>
    </div>
  );
}
```

### `useBenchmark()`

Hook for loading historical benchmark data.

```typescript
import { useBenchmark } from '@/lib/hooks';
import { useEffect } from 'react';

export function BenchmarkDashboard() {
  const { data, loading, error, fetch } = useBenchmark();

  useEffect(() => {
    fetch();
  }, [fetch]);

  if (loading) return <p>Cargando...</p>;
  if (error) return <p>Error: {error.message}</p>;

  return (
    <div>
      <p>Total: {data?.total_registros}</p>
      <p>Procesados: {data?.procesados_correctamente}</p>
    </div>
  );
}
```

### `useExportarDeclaracion()` & `useExportarTraslado()`

Hooks for exporting Excel files.

```typescript
import { useExportarDeclaracion, useExportarTraslado } from '@/lib/hooks';

export function ExportButtons() {
  const { loading: declLoading, exportar: exportarDecl } = useExportarDeclaracion();
  const { loading: trasLoading, exportar: exportarTras } = useExportarTraslado();

  return (
    <div>
      <button 
        onClick={() => exportarDecl(8, 2024)}
        disabled={declLoading}
      >
        {declLoading ? 'Exportando...' : 'Exportar Declaración'}
      </button>

      <button
        onClick={() => exportarTras(['id1', 'id2'], 'Transportista')}
        disabled={trasLoading}
      >
        {trasLoading ? 'Exportando...' : 'Exportar Traslado'}
      </button>
    </div>
  );
}
```

### `useEtiquetaPDF()`

Hook for downloading label PDFs.

```typescript
import { useEtiquetaPDF } from '@/lib/hooks';

export function LabelDownloader() {
  const { loading, error, descargar } = useEtiquetaPDF();

  return (
    <button
      onClick={() => descargar('residuo-123')}
      disabled={loading}
    >
      {loading ? 'Descargando...' : 'Descargar Etiqueta PDF'}
    </button>
  );
}
```

### `useClasificacionConReintentos()`

Hook with automatic retry logic.

```typescript
import { useClasificacionConReintentos } from '@/lib/hooks';

export function ResilientClassifier() {
  const { data, loading, error, clasificar, intento } = useClasificacionConReintentos({
    maxReintentos: 5,
    delayMs: 2000,
  });

  return (
    <div>
      {loading && <p>Intento {intento}/5...</p>}
      {error && <p>Error después de 5 intentos: {error.message}</p>}
      <button onClick={() => clasificar(myEntrada)}>Clasificar</button>
    </div>
  );
}
```

---

## Context Provider

Global state management for classification across your app.

### Setup

Wrap your app with `ApiProvider` in `layout.tsx`:

```typescript
import { ApiProvider } from '@/lib/ApiContext';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <ApiProvider>
          {children}
        </ApiProvider>
      </body>
    </html>
  );
}
```

### Usage

```typescript
'use client';

import { useApi, useCurrentResultado, useClasificacionHistory } from '@/lib/ApiContext';

export function MyComponent() {
  const { clasificar, isLoading, error, clearHistory } = useApi();
  const currentResultado = useCurrentResultado();
  const history = useClasificacionHistory();

  return (
    <div>
      {error && <div className="error">{error.message}</div>}
      {isLoading && <div>Clasificando...</div>}
      {currentResultado && (
        <div>
          <h2>{currentResultado.nombre}</h2>
          <p>Confianza: {currentResultado.confianza}</p>
        </div>
      )}
      <p>Historial: {history.length} clasificaciones</p>
      <button onClick={clearHistory}>Limpiar Historial</button>
    </div>
  );
}
```

### Available Selectors

- `useApi()` - Full context
- `useCurrentResultado()` - Current classification result
- `useClasificacionHistory()` - All past results
- `useApiLoading()` - Loading state
- `useApiError()` - Error state

---

## Error Handling

All API functions throw `ApiError` on failure.

```typescript
import { ApiError, clasificarResiduos } from '@/lib/api';

try {
  await clasificarResiduos(entrada);
} catch (err) {
  if (err instanceof ApiError) {
    console.log(err.status); // HTTP status code
    console.log(err.message); // Error message
    console.log(err.data); // Full response data
  }
}
```

### Error Status Codes

| Status | Meaning |
|--------|---------|
| 400 | Bad request (invalid data) |
| 404 | Not found |
| 500 | Server error |
| Other | Network/client error |

---

## Examples

### Complete Wizard Integration

```typescript
'use client';

import { useState } from 'react';
import { useClasificacion } from '@/lib/hooks';
import { EntradaResiduo } from '@/lib/tipos';

export function WizardStep4Review() {
  const { data: resultado, loading, error, clasificar } = useClasificacion();
  const [formData, setFormData] = useState<EntradaResiduo>({...});

  const handleSubmit = async () => {
    try {
      const result = await clasificar(formData);
      // Navigate to results screen
    } catch (err) {
      // Show error message
    }
  };

  if (loading) return <div>Analizando residuo...</div>;
  if (error) return <div>Error: {error.message}</div>;

  if (resultado) {
    return (
      <div>
        <h2>{resultado.nombre}</h2>
        <p>Confianza: {resultado.confianza}</p>
        <div className="warning">
          ⚠️ No mezclar con: {resultado.noMezclarCon.join(', ')}
        </div>
      </div>
    );
  }

  return (
    <button onClick={handleSubmit}>
      Clasificar Residuo
    </button>
  );
}
```

### Dashboard with Real-time Data

```typescript
'use client';

import { useEffect } from 'react';
import { useBenchmark } from '@/lib/hooks';

export function Dashboard() {
  const { data, loading, fetch } = useBenchmark();

  useEffect(() => {
    fetch();
    // Refresh every 5 minutes
    const interval = setInterval(fetch, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetch]);

  if (loading) return <div>Cargando dashboard...</div>;

  return (
    <div className="grid">
      <div className="card">
        <h3>Total Residuos</h3>
        <p className="big-number">{data?.total_registros}</p>
      </div>
      <div className="card">
        <h3>Procesados</h3>
        <p className="big-number">{data?.procesados_correctamente}</p>
      </div>
    </div>
  );
}
```

---

## Environment Configuration

### Development

```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### Production

```bash
NEXT_PUBLIC_API_URL=https://api.residuosclara.ulima.edu.pe
```

### Docker Compose

If running both services with Docker:

```yaml
services:
  backend:
    image: residuos-clara-backend
    ports:
      - "8000:8000"

  frontend:
    image: residuos-clara-frontend
    environment:
      - NEXT_PUBLIC_API_URL=http://backend:8000
```

---

## Troubleshooting

### CORS Errors

Backend must have CORS enabled (it does by default in main.py):

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### Timeout Issues

Adjust environment variable if needed:

```
NEXT_PUBLIC_API_TIMEOUT=60000
```

### API Not Responding

1. Check backend is running: `http://localhost:8000/health`
2. Verify `NEXT_PUBLIC_API_URL` is correct
3. Check network tab in browser DevTools

---

## API Reference Summary

| Function | Method | Endpoint |
|----------|--------|----------|
| `clasificarResiduos()` | POST | `/api/v1/clasificar` |
| `verificarCompatibilidad()` | POST | `/api/v1/acopio/verificar` |
| `obtenerBenchmarkHistorico()` | GET | `/api/v1/historico/benchmark` |
| `exportarDeclaracion()` | GET | `/api/v1/exportar/declaracion` |
| `exportarTraslado()` | GET | `/api/v1/exportar/traslado` |
| `obtenerEtiquetaPDF()` | GET | `/api/v1/etiqueta/{id}/pdf` |

---

## Next Steps

✅ API client created and documented  
→ [Next: Wire up the Classification Wizard](./INTEGRATION.md)
