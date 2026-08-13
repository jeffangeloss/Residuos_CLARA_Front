"use client";

import React, { useEffect, useState } from "react";
import { 
  ShieldAlert, 
  FlaskConical, 
  CheckCircle2, 
  AlertTriangle, 
  Printer, 
  Download, 
  FileSpreadsheet, 
  PlusCircle, 
  Search, 
  Copy, 
  ChevronRight, 
  Sparkles, 
  ArrowLeft,
  X,
  Camera,
  Upload,
  Layers,
  Lock,
  Calendar,
  User,
  Building2,
  FileText,
  Loader
} from "lucide-react";

// La matriz de incompatibilidad y la clasificación viven en el backend, que las
// resuelve contra la tabla `reglas_incompatibilidad`. Esta pantalla no debe
// tener su propia copia: la RF-05 exige una única fuente de verdad.
import { DEPENDENCIAS, LABORATORIOS_POR_DEPENDENCIA } from "@/lib/catalogos";
import { clasificarResiduos, verificarCompatibilidad, exportarDeclaracion, exportarTraslado, obtenerEtiquetaPDF, descargarEtiqueta, obtenerDeclaraciones, escalarAlCSBQR, ApiError } from "@/lib/api";
import type { DeclaracionResumen, EstadoResiduo } from "@/lib/api";
import type { EntradaResiduo, Resultado, CategoriaId, Veredicto } from "@/lib/tipos";

// Ciclo de vida del residuo. Los valores los define el backend; aquí solo se
// les da nombre legible y color.
const ESTADO_ETIQUETA: Record<EstadoResiduo, string> = {
  GENERADO: "Generado",
  EN_TRASLADO: "En traslado",
  ALMACENADO: "En acopio",
  DISPUESTO: "Dispuesto",
  EN_EVALUACION: "En evaluación",
};

const ESTADO_ESTILO: Record<EstadoResiduo, string> = {
  GENERADO: "bg-[#EAF2FB] text-[#1F3B5B]",
  EN_TRASLADO: "bg-[#FDF0E6] text-[#EE7623]",
  ALMACENADO: "bg-[#E8F6EF] text-[#1E8449]",
  DISPUESTO: "bg-[#EFF1F4] text-[#6B7688]",
  EN_EVALUACION: "bg-[#FCF3CF] text-[#D68910]",
};

export default function Home() {
  // Navigation State: 1..7 (Corresponde a las 7 pantallas de Figma)
  const [activeScreen, setActiveScreen] = useState<number>(1);
  const [activeStep, setActiveStep] = useState<number>(1); // Paso del asistente (1..4)

  // Form State para la Pantalla 2 (Asistente)
  const [dependencia, setDependencia] = useState<string>("Ingeniería Industrial");
  const [laboratorio, setLaboratorio] = useState<string>("Química General");
  const [actividad, setActividad] = useState<string>("Recuperación redox de cobre metálico");
  const [origen, setOrigen] = useState<"Académico" | "Proyecto">("Académico");
  const [responsable, setResponsable] = useState<string>("Lic. Álvarez");
  const [fecha, setFecha] = useState<string>("2026-08-11");
  const [descripcionText, setDescripcionText] = useState<string>(
    "Reacción de desplazamiento redox: el hierro desplaza al cobre del sulfato de cobre(II). Se decantó y lavó el sólido."
  );
  
  // Insumos en fichas eliminables
  const [insumoInput, setInsumoInput] = useState<string>("");
  const [insumosList, setInsumosList] = useState<string[]>([
    "sulfato de cobre(II) 1.0 mol/L",
    "hierro en polvo"
  ]);

  // Switches
  const [esPunzocortante, setEsPunzocortante] = useState<boolean>(false);
  const [esBiologico, setEsBiologico] = useState<boolean>(false);
  const [esEnvaseVacio, setEsEnvaseVacio] = useState<boolean>(false);
  const [desconocido, setDesconocido] = useState<boolean>(false);

  // Paso 3: Cantidad y Envase
  const [estadoFisico, setEstadoFisico] = useState<"Líquido" | "Sólido">("Líquido");
  const [pesoBrutoG, setPesoBrutoG] = useState<number>(2600); // 2.6 kg bruto
  const [taraG, setTaraG] = useState<number>(200); // 200 g tara
  const [ph, setPh] = useState<string>("3.5");
  const [fotoAdjunta, setFotoAdjunta] = useState<boolean>(true);

  // Estado del Resultado (Pantalla 3)
  const [esNoIdentificado, setEsNoIdentificado] = useState<boolean>(false);
  const [copiadoIdx, setCopiadoIdx] = useState<number | null>(null);
  const [apiResultado, setApiResultado] = useState<Resultado | null>(null);
  const [apiLoading, setApiLoading] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Estado del Punto de Acopio (Pantalla 5)
  const [selectedAcopioResiduos, setSelectedAcopioResiduos] = useState<string[]>([]);
  const [declaraciones, setDeclaraciones] = useState<DeclaracionResumen[]>([]);
  const [compatibilidadLoading, setCompatibilidadLoading] = useState<boolean>(false);
  const [compatibilidadError, setCompatibilidadError] = useState<string | null>(null);
  const [compatibilidadResultado, setCompatibilidadResultado] = useState<{
    veredicto: Veredicto;
    conflictos?: Array<{ a: string; b: string; veredicto: string; razon: string }>;
    razon?: string;
  } | null>(null);

  // Estado de Exportar (Pantalla 6)
  const [exportLoading, setExportLoading] = useState<boolean>(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [exportTrasladoLoading, setExportTrasladoLoading] = useState<boolean>(false);
  const [exportTrasladoError, setExportTrasladoError] = useState<string | null>(null);

  // Estado de Etiqueta PDF (Pantalla 4)
  const [labelLoading, setLabelLoading] = useState<boolean>(false);
  const [labelError, setLabelError] = useState<string | null>(null);

  // Cálculo del peso neto
  const pesoNetoG = Math.max(0, pesoBrutoG - taraG);
  const pesoNetoKg = (pesoNetoG / 1000).toFixed(2);

  useEffect(() => {
    if (![1, 5, 6, 7].includes(activeScreen)) return;

    obtenerDeclaraciones()
      .then((records) => setDeclaraciones(records))
      .catch(() => {
        // La pantalla conserva su estado local si el backend aún no está disponible.
      });
  }, [activeScreen, apiResultado?.idResiduo]);

  const periodPrefix = new Date().toISOString().slice(0, 7);
  const declaracionesDelMes = declaraciones.filter((declaracion) => declaracion.fecha?.startsWith(periodPrefix));
  // Solo se totaliza lo declarado en kilogramos: sumar masa con volumen no
  // produce ninguna magnitud. El volumen se totaliza aparte.
  const pesoTotalKg = declaraciones
    .filter((d) => d.unidad === "Kg")
    .reduce((total, d) => total + (d.cantidad || 0), 0);
  const volumenTotalL = declaraciones
    .filter((d) => d.unidad === "L")
    .reduce((total, d) => total + (d.cantidad || 0), 0);
  const escaladas = declaraciones.filter((declaracion) => declaracion.escalar_csbqr).length;
  const noIdentificadas = declaraciones.filter((declaracion) => declaracion.confianza === "Bajo").length;

  // Agregar insumo en ficha
  const handleAddInsumo = () => {
    if (insumoInput.trim()) {
      setInsumosList([...insumosList, insumoInput.trim()]);
      setInsumoInput("");
    }
  };

  const handleRemoveInsumo = (index: number) => {
    setInsumosList(insumosList.filter((_, i) => i !== index));
  };

  // Llamada a la API para clasificar residuo
  const handleClasificar = async () => {
    // Reset errors
    setApiError(null);
    setApiLoading(true);

    try {
      // Build the EntradaResiduo object from form state
      const entrada: EntradaResiduo = {
        dependencia,
        laboratorio,
        actividad,
        origen: origen as "Académico" | "Proyecto",
        responsable,
        elaboradoPor: undefined,
        fecha,
        descripcion: descripcionText,
        insumos: insumosList,
        estadoFisico: estadoFisico as "Líquido" | "Sólido",
        pesoBrutoG,
        taraG,
        ph: ph ? parseFloat(ph) : undefined,
        fotoUrl: fotoAdjunta ? "placeholder-url" : undefined,
        esPunzocortante,
        esBiologico,
        esAerosol: false,
        esEnvaseVacio: esEnvaseVacio,
        desconocido,
      };

      // Call the API
      const resultado = await clasificarResiduos(entrada);

      // Store result and navigate
      setApiResultado(resultado);
      setEsNoIdentificado(resultado.confianza === "Bajo"); // Auto-detect low confidence
      setApiLoading(false);
      setActiveScreen(3);
    } catch (error) {
      const message =
        error instanceof ApiError
          ? `${error.message}${error.data?.error ? ": " + error.data.error : ""}`
          : String(error);
      setApiError(message);
      setApiLoading(false);
    }
  };

  // Handler para verificar compatibilidad en punto de acopio
  const handleVerificarCompatibilidad = async () => {
    setCompatibilidadError(null);
    setCompatibilidadLoading(true);
    setCompatibilidadResultado(null);

    try {
      const gruposAVerificar = selectedAcopioResiduos
        .map((id) => declaraciones.find((declaracion) => declaracion.id_residuo === id)?.grupo_compatibilidad)
        .filter((grupo): grupo is string => Boolean(grupo));

      if (gruposAVerificar.length === 0) {
        setCompatibilidadError("Selecciona al menos un residuo para verificar");
        setCompatibilidadLoading(false);
        return;
      }

      // Call the compatibility API
      const resultado = await verificarCompatibilidad(gruposAVerificar);
      setCompatibilidadResultado(resultado);
      setCompatibilidadLoading(false);
    } catch (error) {
      const message =
        error instanceof ApiError
          ? `${error.message}${error.data?.error ? ": " + error.data.error : ""}`
          : String(error);
      setCompatibilidadError(message);
      setCompatibilidadLoading(false);
    }
  };

  // Handler para exportar declaración como Excel
  const handleExportarDeclaracion = async () => {
    setExportError(null);
    setExportLoading(true);

    try {
      // For demo, use current date (month/year)
      const today = new Date();
      const month = today.getMonth() + 1; // getMonth() is 0-indexed
      const year = today.getFullYear();

      // Call the export API - returns a Blob
      const blob = await exportarDeclaracion(month, year);

      // Create a download link and trigger download
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Declaracion_${month.toString().padStart(2, "0")}_${year}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      setExportLoading(false);
    } catch (error) {
      const message =
        error instanceof ApiError
          ? `${error.message}${error.data?.error ? ": " + error.data.error : ""}`
          : String(error);
      setExportError(message);
      setExportLoading(false);
    }
  };

  // Handler para exportar traslado como Excel
  const handleExportarTraslado = async (transportista: string = "Transportista") => {
    setExportTrasladoError(null);
    setExportTrasladoLoading(true);

    try {
      const residuoIds = selectedAcopioResiduos.length
        ? selectedAcopioResiduos
        : apiResultado?.idResiduo
          ? [apiResultado.idResiduo]
          : [];

      if (!residuoIds.length) {
        throw new ApiError(400, "Selecciona o registra al menos un residuo antes de generar el traslado");
      }

      // Call the export API - returns a Blob
      const blob = await exportarTraslado(residuoIds, transportista);

      // Create a download link and trigger download
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Traslado_${new Date().getTime()}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      setExportTrasladoLoading(false);
    } catch (error) {
      const message =
        error instanceof ApiError
          ? `${error.message}${error.data?.error ? ": " + error.data.error : ""}`
          : String(error);
      setExportTrasladoError(message);
      setExportTrasladoLoading(false);
    }
  };

  // Handler para imprimir etiqueta PDF
  const handleImprimirEtiqueta = async () => {
    setLabelError(null);
    setLabelLoading(true);

    try {
      if (!apiResultado?.idResiduo) {
        setLabelError("No hay residuo clasificado. Clasifica un residuo primero.");
        setLabelLoading(false);
        return;
      }

      // Get the PDF blob
      const blob = await obtenerEtiquetaPDF(apiResultado.idResiduo);

      // Create a temporary URL and open in new tab for printing
      const url = window.URL.createObjectURL(blob);
      const printWindow = window.open(url);
      
      if (printWindow) {
        printWindow.addEventListener('load', () => {
          printWindow.print();
        });
      }

      setLabelLoading(false);
    } catch (error) {
      const message =
        error instanceof ApiError
          ? `${error.message}${error.data?.error ? ": " + error.data.error : ""}`
          : String(error);
      setLabelError(message);
      setLabelLoading(false);
    }
  };

  // Handler para descargar etiqueta PDF
  const handleDescargarEtiqueta = async () => {
    setLabelError(null);
    setLabelLoading(true);

    try {
      if (!apiResultado?.idResiduo) {
        setLabelError("No hay residuo clasificado. Clasifica un residuo primero.");
        setLabelLoading(false);
        return;
      }

      // Download the PDF using the helper function
      await descargarEtiqueta(apiResultado.idResiduo, `etiqueta-${apiResultado.idResiduo}.pdf`);

      setLabelLoading(false);
    } catch (error) {
      const message =
        error instanceof ApiError
          ? `${error.message}${error.data?.error ? ": " + error.data.error : ""}`
          : String(error);
      setLabelError(message);
      setLabelLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#3F4A5A] pb-24">
      {/* ═══════════════════════════════════════════════════════════════
          HEADER INSTITUCIONAL Y NAVEGACIÓN DE PANTALLAS (1..7)
      ═══════════════════════════════════════════════════════════════ */}
      <header className="bg-white border-b border-[#E2E6EC] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {/* Logotipo Estrella de 8 Puntas CLARA */}
            <div className="w-10 h-10 bg-[#EE7623] rounded-lg flex items-center justify-center text-white shadow-sm font-bold text-xl">
              ✴
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#1F3B5B] flex items-center gap-1.5">
                CLARA<span className="text-[#EE7623]">+</span>
              </h1>
              <p className="text-xs text-[#6B7688]">Gestión de Residuos Peligrosos ULima</p>
            </div>
          </div>

          <div className="flex items-center space-x-2 text-sm">
            <span className="hidden sm:inline bg-[#FDF0E6] text-[#EE7623] px-3 py-1 rounded-full font-medium text-xs">
              Lic. Álvarez · Lab. Química General
            </span>
          </div>
        </div>

        {/* NAVEGADOR DE LAS 7 PANTALLAS DESIGNADAS EN FIGMA */}
        <div className="bg-[#1F3B5B] text-white overflow-x-auto scrollbar-none">
          <div className="max-w-7xl mx-auto px-2 flex space-x-1 py-1.5 text-xs whitespace-nowrap">
            <button
              onClick={() => setActiveScreen(1)}
              className={`px-3 py-1.5 rounded-md font-medium transition ${
                activeScreen === 1 ? "bg-[#EE7623] text-white" : "text-gray-300 hover:text-white"
              }`}
            >
              1. Inicio
            </button>
            <button
              onClick={() => setActiveScreen(2)}
              className={`px-3 py-1.5 rounded-md font-medium transition ${
                activeScreen === 2 ? "bg-[#EE7623] text-white" : "text-gray-300 hover:text-white"
              }`}
            >
              2. Asistente (4 Pasos)
            </button>
            <button
              onClick={() => setActiveScreen(3)}
              className={`px-3 py-1.5 rounded-md font-medium transition ${
                activeScreen === 3 ? "bg-[#EE7623] text-white" : "text-gray-300 hover:text-white"
              }`}
            >
              3. Resultado
            </button>
            <button
              onClick={() => setActiveScreen(4)}
              className={`px-3 py-1.5 rounded-md font-medium transition ${
                activeScreen === 4 ? "bg-[#EE7623] text-white" : "text-gray-300 hover:text-white"
              }`}
            >
              4. Etiqueta (10×15cm)
            </button>
            <button
              onClick={() => setActiveScreen(5)}
              className={`px-3 py-1.5 rounded-md font-medium transition ${
                activeScreen === 5 ? "bg-[#EE7623] text-white" : "text-gray-300 hover:text-white"
              }`}
            >
              5. Punto Acopio
            </button>
            <button
              onClick={() => setActiveScreen(6)}
              className={`px-3 py-1.5 rounded-md font-medium transition ${
                activeScreen === 6 ? "bg-[#EE7623] text-white" : "text-gray-300 hover:text-white"
              }`}
            >
              6. Declaración Período
            </button>
            <button
              onClick={() => setActiveScreen(7)}
              className={`px-3 py-1.5 rounded-md font-medium transition ${
                activeScreen === 7 ? "bg-[#EE7623] text-white" : "text-gray-300 hover:text-white"
              }`}
            >
              7. Panel CSBQR
            </button>
          </div>
        </div>
      </header>

      {/* ═══════════════════════════════════════════════════════════════
          PANTALLA 1 — INICIO ("MIS DECLARACIONES")
      ═══════════════════════════════════════════════════════════════ */}
      {activeScreen === 1 && (
        <main className="max-w-md mx-auto sm:max-w-2xl px-4 py-6">
          {/* Botón Principal Naranja A Todo Ancho */}
          <button
            onClick={() => {
              setActiveStep(1);
              setActiveScreen(2);
            }}
            className="w-full bg-[#EE7623] hover:bg-[#d96516] text-white py-4 px-6 rounded-xl font-semibold text-lg shadow-md flex items-center justify-center space-x-2 transition min-h-[48px] active:scale-[0.99]"
          >
            <PlusCircle className="w-6 h-6" />
            <span>Declarar un residuo</span>
          </button>

          {/* Tarjetas de Resumen en Fila */}
          <div className="grid grid-cols-2 gap-4 mt-6">
            <div className="bg-white p-4 rounded-xl border border-[#E2E6EC] shadow-sm">
              <span className="text-xs text-[#6B7688] font-medium block uppercase tracking-wider">
                Residuos este mes
              </span>
              <span className="text-3xl font-bold text-[#1F3B5B] mt-1 block">{declaracionesDelMes.length}</span>
            </div>
            <div className="bg-white p-4 rounded-xl border border-[#E2E6EC] shadow-sm">
              <span className="text-xs text-[#6B7688] font-medium block uppercase tracking-wider">
                Pendientes de atención CSBQR
              </span>
              <span className="text-3xl font-bold text-[#D68910] mt-1 block">{escaladas}</span>
            </div>
          </div>

          {/* Lista de Declaraciones Recientes */}
          <div className="mt-8">
            <h2 className="text-lg font-bold text-[#1F3B5B] mb-3">Declaraciones recientes</h2>
            
            <div className="space-y-3">
              {declaraciones.slice(0, 5).map((declaracion) => (
                <div key={declaracion.id_residuo} className="bg-white p-4 rounded-xl border border-[#E2E6EC] shadow-sm">
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-mono font-bold text-[#1F3B5B]">{declaracion.id_residuo}</span>
                    <span className="text-xs text-[#6B7688]">{declaracion.fecha || "Sin fecha"}</span>
                  </div>
                  <h3 className="font-semibold text-sm text-[#1F3B5B] mt-1">
                    {declaracion.nombre_normalizado || declaracion.descripcion || "Residuo sin descripción"}
                  </h3>
                  <div className="flex items-center justify-between mt-3">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#FCF3CF] text-[#D68910]">
                      ● {declaracion.categoria_nombre || "En evaluación"}
                    </span>
                    <span className="text-sm font-bold text-[#3F4A5A]">{(declaracion.cantidad ?? 0).toFixed(2)} {declaracion.unidad ?? "Kg"}</span>
                  </div>
                  {declaracion.estado && (
                    <div className="mt-2 flex items-center gap-2">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${ESTADO_ESTILO[declaracion.estado]}`}>
                        {ESTADO_ETIQUETA[declaracion.estado]}
                      </span>
                      {declaracion.escalar_csbqr && (
                        <span className="text-[11px] font-semibold text-[#C0392B]">Escalado al CSBQR</span>
                      )}
                    </div>
                  )}
                </div>
              ))}
              {declaraciones.length === 0 && (
                <p className="text-sm text-[#6B7688] bg-white p-4 rounded-xl border border-[#E2E6EC]">Aún no hay declaraciones registradas.</p>
              )}
            </div>
          </div>

          {/* Accesos Secundarios */}
          <div className="grid grid-cols-2 gap-4 mt-8">
            <button
              onClick={() => setActiveScreen(5)}
              className="p-4 bg-white rounded-xl border border-[#E2E6EC] hover:border-[#1F3B5B] text-left transition flex flex-col justify-between"
            >
              <ShieldAlert className="w-6 h-6 text-[#1F3B5B] mb-2" />
              <span className="text-xs font-bold text-[#1F3B5B]">Revisar punto de acopio</span>
            </button>
            <button
              onClick={() => alert("Abriendo Guía Rápida de Manejo de RESPEL ULima...")}
              className="p-4 bg-white rounded-xl border border-[#E2E6EC] hover:border-[#1F3B5B] text-left transition flex flex-col justify-between"
            >
              <FileText className="w-6 h-6 text-[#EE7623] mb-2" />
              <span className="text-xs font-bold text-[#1F3B5B]">Guía rápida de residuos</span>
            </button>
          </div>
        </main>
      )}

      {/* ═══════════════════════════════════════════════════════════════
          PANTALLA 2 — DECLARAR UN RESIDUO (ASISTENTE 4 PASOS)
      ═══════════════════════════════════════════════════════════════ */}
      {activeScreen === 2 && (
        <main className="max-w-md mx-auto sm:max-w-2xl px-4 py-6">
          {/* Stepper Superior */}
          <div className="bg-white p-4 rounded-xl border border-[#E2E6EC] mb-6 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className={`flex items-center space-x-1 ${activeStep === 1 ? "text-[#EE7623]" : "text-[#6B7688]"}`}>
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${activeStep === 1 ? "bg-[#EE7623] text-white" : "bg-gray-200"}`}>1</span>
                <span className="hidden sm:inline">Actividad</span>
              </span>
              <ChevronRight className="w-4 h-4 text-gray-400" />
              <span className={`flex items-center space-x-1 ${activeStep === 2 ? "text-[#EE7623]" : "text-[#6B7688]"}`}>
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${activeStep === 2 ? "bg-[#EE7623] text-white" : "bg-gray-200"}`}>2</span>
                <span className="hidden sm:inline">Composición</span>
              </span>
              <ChevronRight className="w-4 h-4 text-gray-400" />
              <span className={`flex items-center space-x-1 ${activeStep === 3 ? "text-[#EE7623]" : "text-[#6B7688]"}`}>
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${activeStep === 3 ? "bg-[#EE7623] text-white" : "bg-gray-200"}`}>3</span>
                <span className="hidden sm:inline">Cantidad/Envase</span>
              </span>
              <ChevronRight className="w-4 h-4 text-gray-400" />
              <span className={`flex items-center space-x-1 ${activeStep === 4 ? "text-[#EE7623]" : "text-[#6B7688]"}`}>
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${activeStep === 4 ? "bg-[#EE7623] text-white" : "bg-gray-200"}`}>4</span>
                <span className="hidden sm:inline">Revisión</span>
              </span>
            </div>
          </div>

          {/* PASO 1 — ACTIVIDAD */}
          {activeStep === 1 && (
            <div className="bg-white p-6 rounded-xl border border-[#E2E6EC] space-y-4 shadow-sm">
              <h2 className="text-lg font-bold text-[#1F3B5B]">Paso 1: Origen y Actividad</h2>
              
              <div>
                <label className="block text-xs font-semibold text-[#3F4A5A] mb-1">Dependencia</label>
                <select
                  value={dependencia}
                  onChange={(e) => setDependencia(e.target.value)}
                  className="w-full p-3 border border-[#E2E6EC] rounded-lg text-sm bg-white text-[#3F4A5A] font-medium"
                >
                  {DEPENDENCIAS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3F4A5A] mb-1">Laboratorio / Tópico</label>
                <select
                  value={laboratorio}
                  onChange={(e) => setLaboratorio(e.target.value)}
                  className="w-full p-3 border border-[#E2E6EC] rounded-lg text-sm bg-white text-[#3F4A5A] font-medium"
                >
                  {(LABORATORIOS_POR_DEPENDENCIA[dependencia] || ["Química General"]).map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3F4A5A] mb-1">Origen de la generación</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setOrigen("Académico")}
                    className={`py-3 rounded-lg border text-sm font-semibold transition min-h-[48px] ${
                      origen === "Académico" ? "border-[#EE7623] bg-[#FDF0E6] text-[#EE7623]" : "border-[#E2E6EC] text-[#3F4A5A]"
                    }`}
                  >
                    Académico
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrigen("Proyecto")}
                    className={`py-3 rounded-lg border text-sm font-semibold transition min-h-[48px] ${
                      origen === "Proyecto" ? "border-[#EE7623] bg-[#FDF0E6] text-[#EE7623]" : "border-[#E2E6EC] text-[#3F4A5A]"
                    }`}
                  >
                    Proyecto
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3F4A5A] mb-1">Nombre de la actividad</label>
                <input
                  type="text"
                  value={actividad}
                  onChange={(e) => setActividad(e.target.value)}
                  className="w-full p-3 border border-[#E2E6EC] rounded-lg text-sm text-[#3F4A5A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#3F4A5A] mb-1">Responsable</label>
                  <input
                    type="text"
                    value={responsable}
                    onChange={(e) => setResponsable(e.target.value)}
                    className="w-full p-3 border border-[#E2E6EC] rounded-lg text-sm text-[#3F4A5A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3F4A5A] mb-1">Fecha</label>
                  <input
                    type="date"
                    value={fecha}
                    onChange={(e) => setFecha(e.target.value)}
                    className="w-full p-3 border border-[#E2E6EC] rounded-lg text-sm text-[#3F4A5A]"
                  />
                </div>
              </div>

              <button
                onClick={() => setActiveStep(2)}
                className="w-full bg-[#EE7623] text-white py-3 rounded-lg font-semibold mt-4 shadow-sm min-h-[48px]"
              >
                Continuar a Composición
              </button>
            </div>
          )}

          {/* PASO 2 — COMPOSICIÓN */}
          {activeStep === 2 && (
            <div className="bg-white p-6 rounded-xl border border-[#E2E6EC] space-y-4 shadow-sm">
              <h2 className="text-lg font-bold text-[#1F3B5B]">Paso 2: Composición del Residuo</h2>

              <div>
                <label className="block text-xs font-semibold text-[#3F4A5A] mb-1">¿Qué hiciste?</label>
                <textarea
                  value={descripcionText}
                  onChange={(e) => setDescripcionText(e.target.value)}
                  rows={3}
                  className="w-full p-3 border border-[#E2E6EC] rounded-lg text-sm text-[#3F4A5A]"
                  placeholder="Describa la reacción o procedimiento..."
                />
              </div>

              {/* Insumos en Fichas Eliminables */}
              <div>
                <label className="block text-xs font-semibold text-[#3F4A5A] mb-1">Insumos usados</label>
                <div className="flex space-x-2 mb-2">
                  <input
                    type="text"
                    value={insumoInput}
                    onChange={(e) => setInsumoInput(e.target.value)}
                    placeholder="Ej. Ácido Sulfúrico 98%"
                    className="flex-1 p-3 border border-[#E2E6EC] rounded-lg text-sm"
                  />
                  <button
                    type="button"
                    onClick={handleAddInsumo}
                    className="bg-[#1F3B5B] text-white px-4 rounded-lg text-sm font-semibold min-h-[48px]"
                  >
                    Agregar
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 mt-2">
                  {insumosList.map((ins, idx) => (
                    <span
                      key={idx}
                      className="bg-[#FDF0E6] text-[#EE7623] border border-[#EE7623]/30 px-3 py-1.5 rounded-full text-xs font-medium flex items-center space-x-1.5"
                    >
                      <span>{ins}</span>
                      <button
                        onClick={() => handleRemoveInsumo(idx)}
                        className="hover:text-red-600 font-bold"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Interruptores Especiales */}
              <div className="pt-3 border-t border-[#E2E6EC] space-y-3">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-xs font-medium text-[#3F4A5A]">Contiene punzocortantes</span>
                  <input
                    type="checkbox"
                    checked={esPunzocortante}
                    onChange={(e) => setEsPunzocortante(e.target.checked)}
                    className="w-5 h-5 accent-[#EE7623]"
                  />
                </label>
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-xs font-medium text-[#3F4A5A]">Contiene material biológico</span>
                  <input
                    type="checkbox"
                    checked={esBiologico}
                    onChange={(e) => setEsBiologico(e.target.checked)}
                    className="w-5 h-5 accent-[#EE7623]"
                  />
                </label>
                
                {/* Switch de Contingencia en Ámbar */}
                <div className="p-3 bg-[#FCF3CF] rounded-lg border border-[#D68910]/30 mt-2">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-xs font-bold text-[#D68910] flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4" />
                      No sé qué contiene / Composición desconocida
                    </span>
                    <input
                      type="checkbox"
                      checked={desconocido}
                      onChange={(e) => setDesconocido(e.target.checked)}
                      className="w-5 h-5 accent-[#D68910]"
                    />
                  </label>
                </div>
              </div>

              <div className="flex space-x-2 pt-4">
                <button
                  onClick={() => setActiveStep(1)}
                  className="w-1/3 border border-[#E2E6EC] text-[#3F4A5A] py-3 rounded-lg font-semibold min-h-[48px]"
                >
                  Atrás
                </button>
                <button
                  onClick={() => setActiveStep(3)}
                  className="w-2/3 bg-[#EE7623] text-white py-3 rounded-lg font-semibold shadow-sm min-h-[48px]"
                >
                  Continuar a Cantidad
                </button>
              </div>
            </div>
          )}

          {/* PASO 3 — CANTIDAD Y ENVASE */}
          {activeStep === 3 && (
            <div className="bg-white p-6 rounded-xl border border-[#E2E6EC] space-y-4 shadow-sm">
              <h2 className="text-lg font-bold text-[#1F3B5B]">Paso 3: Cantidad y Envase</h2>

              <div>
                <label className="block text-xs font-semibold text-[#3F4A5A] mb-1">Estado físico</label>
                <div className="grid grid-cols-3 gap-2">
                  {(["Líquido", "Sólido"] as const).map((ef) => (
                    <button
                      key={ef}
                      type="button"
                      onClick={() => setEstadoFisico(ef)}
                      className={`py-3 rounded-lg border text-xs font-semibold transition min-h-[48px] ${
                        estadoFisico === ef ? "border-[#EE7623] bg-[#FDF0E6] text-[#EE7623]" : "border-[#E2E6EC] text-[#3F4A5A]"
                      }`}
                    >
                      {ef}
                    </button>
                  ))}
                </div>
              </div>

              {/* Unidad KG Fija No Editable */}
              <div>
                <label className="block text-xs font-semibold text-[#3F4A5A] mb-1">Peso Bruto (Balanza)</label>
                <div className="flex items-center border border-[#E2E6EC] rounded-lg overflow-hidden">
                  <input
                    type="number"
                    value={pesoBrutoG}
                    onChange={(e) => setPesoBrutoG(Number(e.target.value))}
                    className="flex-1 p-3 text-sm font-semibold text-[#1F3B5B]"
                  />
                  <span className="bg-gray-100 px-4 py-3 text-xs font-bold text-[#6B7688] border-l border-[#E2E6EC]">
                    gramos (g)
                  </span>
                </div>
                <p className="text-[11px] text-[#6B7688] mt-1">
                  Peso Neto Calculado: <strong className="text-[#1F3B5B]">{pesoNetoKg} kg</strong> (Fórmula: Bruto − Tara)
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3F4A5A] mb-1">Tara del envase (g)</label>
                <input
                  type="number"
                  value={taraG}
                  onChange={(e) => setTaraG(Number(e.target.value))}
                  className="w-full p-3 border border-[#E2E6EC] rounded-lg text-sm text-[#3F4A5A]"
                />
              </div>

              {estadoFisico === "Líquido" && (
                <div>
                  <label className="block text-xs font-semibold text-[#3F4A5A] mb-1">pH medido (Opcional)</label>
                  <input
                    type="text"
                    value={ph}
                    onChange={(e) => setPh(e.target.value)}
                    placeholder="ej. 3.5"
                    className="w-full p-3 border border-[#E2E6EC] rounded-lg text-sm text-[#3F4A5A]"
                  />
                  <span className="text-[11px] text-[#6B7688]">Si no se midió, dejar vacío (se estimará por categoría).</span>
                </div>
              )}

              {/* Subida de Foto */}
              <div>
                <label className="block text-xs font-semibold text-[#3F4A5A] mb-1">Foto del envase</label>
                <button
                  type="button"
                  onClick={() => setFotoAdjunta(true)}
                  className="w-full p-4 border-2 border-dashed border-[#EE7623]/40 rounded-xl bg-[#FDF0E6]/50 flex flex-col items-center justify-center text-[#EE7623] hover:bg-[#FDF0E6] transition min-h-[48px]"
                >
                  <Camera className="w-6 h-6 mb-1" />
                  <span className="text-xs font-bold">
                    {fotoAdjunta ? "✓ Foto adjuntada (envase.jpg)" : "Tomar o adjuntar foto"}
                  </span>
                </button>
              </div>

              <div className="flex space-x-2 pt-4">
                <button
                  onClick={() => setActiveStep(2)}
                  className="w-1/3 border border-[#E2E6EC] text-[#3F4A5A] py-3 rounded-lg font-semibold min-h-[48px]"
                >
                  Atrás
                </button>
                <button
                  onClick={() => setActiveStep(4)}
                  className="w-2/3 bg-[#EE7623] text-white py-3 rounded-lg font-semibold shadow-sm min-h-[48px]"
                >
                  Ir a Revisión
                </button>
              </div>
            </div>
          )}

          {/* PASO 4 — REVISIÓN */}
          {activeStep === 4 && (
            <div className="bg-white p-6 rounded-xl border border-[#E2E6EC] space-y-4 shadow-sm">
              <h2 className="text-lg font-bold text-[#1F3B5B]">Paso 4: Revisión del Registro</h2>

              <div className="space-y-3 text-xs divide-y divide-[#E2E6EC]">
                <div className="pt-2 flex justify-between">
                  <div>
                    <span className="text-[#6B7688] block">Laboratorio</span>
                    <strong className="text-[#1F3B5B] text-sm">{laboratorio} ({dependencia})</strong>
                  </div>
                  <button onClick={() => setActiveStep(1)} className="text-[#EE7623] font-bold">Editar</button>
                </div>

                <div className="pt-2 flex justify-between">
                  <div>
                    <span className="text-[#6B7688] block">Composición</span>
                    <strong className="text-[#1F3B5B] text-sm">{insumosList.join(", ")}</strong>
                  </div>
                  <button onClick={() => setActiveStep(2)} className="text-[#EE7623] font-bold">Editar</button>
                </div>

                <div className="pt-2 flex justify-between">
                  <div>
                    <span className="text-[#6B7688] block">Cantidad Neto</span>
                    <strong className="text-[#1F3B5B] text-sm">{pesoNetoKg} kg ({pesoBrutoG}g bruto)</strong>
                  </div>
                  <button onClick={() => setActiveStep(3)} className="text-[#EE7623] font-bold">Editar</button>
                </div>
              </div>

              <button
                onClick={handleClasificar}
                disabled={apiLoading}
                className="w-full bg-[#EE7623] hover:bg-[#d96516] disabled:bg-gray-400 disabled:cursor-not-allowed text-white py-4 rounded-xl font-bold text-base shadow-md mt-4 flex items-center justify-center space-x-2 min-h-[48px] transition"
              >
                {apiLoading ? (
                  <>
                    <Loader className="w-5 h-5 animate-spin" />
                    <span>Clasificando...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    <span>Clasificar Residuo</span>
                  </>
                )}
              </button>
            </div>
          )}
        </main>
      )}

      {/* ═══════════════════════════════════════════════════════════════
          PANTALLA 3 — RESULTADO DE LA CLASIFICACIÓN (CORAZÓN DEL APP)
      ═══════════════════════════════════════════════════════════════ */}
      {activeScreen === 3 && (
        <main className="max-w-md mx-auto sm:max-w-2xl px-4 py-6 space-y-5">
          {/* LOADING STATE */}
          {apiLoading && (
            <div className="bg-white p-8 rounded-xl border border-[#E2E6EC] shadow-sm text-center">
              <Loader className="w-8 h-8 animate-spin text-[#EE7623] mx-auto mb-3" />
              <p className="text-sm font-semibold text-[#3F4A5A]">Analizando residuo...</p>
              <p className="text-xs text-[#6B7688] mt-1">Por favor espera mientras el sistema classifica</p>
            </div>
          )}

          {/* ERROR STATE */}
          {apiError && !apiLoading && (
            <div className="bg-[#FADBD8] border-l-4 border-[#C0392B] p-4 rounded-r-xl">
              <div className="flex items-start space-x-2">
                <AlertTriangle className="w-5 h-5 text-[#C0392B] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[#C0392B] text-sm">Error en la clasificación</p>
                  <p className="text-xs text-[#C0392B] mt-1">{apiError}</p>
                  <button
                    onClick={() => {
                      setApiError(null);
                      setActiveScreen(2);
                    }}
                    className="mt-2 text-xs font-bold text-[#C0392B] underline"
                  >
                    Volver al formulario
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* RESULT STATE - Show when not loading and no error */}
          {!apiLoading && !apiError && apiResultado && (
            <>
              {/* VARIANTE DE RIESGO: NO IDENTIFICADO */}
              {esNoIdentificado ? (
                <div className="space-y-4">
                  <div className="bg-[#FCF3CF] border-l-4 border-[#D68910] p-4 rounded-r-xl">
                    <div className="flex items-center space-x-2 text-[#D68910] font-bold text-sm">
                      <AlertTriangle className="w-5 h-5" />
                      <span>Aísla este envase y no lo muevas. Requiere confirmación del CSBQR</span>
                    </div>
                    <button
                      onClick={async () => {
                        if (!apiResultado?.idResiduo) return;
                        try {
                          await escalarAlCSBQR(apiResultado.idResiduo);
                          setApiResultado({ ...apiResultado, escalar: true });
                        } catch (error) {
                          setApiError(error instanceof ApiError ? error.message : String(error));
                        }
                      }}
                      className="mt-3 bg-[#D68910] text-white px-4 py-2 rounded-lg text-xs font-bold"
                    >
                      Avisar al CSBQR
                    </button>
                  </div>

                  <div className="bg-white p-6 rounded-xl border border-[#E2E6EC] shadow-sm">
                    <h2 className="text-xl font-bold text-[#1F3B5B]">Residuo Químico No Identificado en Evaluación</h2>
                    <div className="mt-2 flex items-center space-x-2">
                      <span className="text-xs font-bold text-red-600">Nivel de Confianza: BAJO</span>
                      <div className="flex space-x-1">
                        <span className="w-3 h-2 bg-red-600 rounded-sm"></span>
                        <span className="w-3 h-2 bg-gray-200 rounded-sm"></span>
                        <span className="w-3 h-2 bg-gray-200 rounded-sm"></span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* VARIANTE NORMAL: CLASIFICADO CON ÉXITO */
                <>
                  {/* Encabezado Nombre Normalizado + Medidor de Confianza */}
                  <div className="bg-white p-6 rounded-xl border border-[#E2E6EC] shadow-sm">
                    <h2 className="text-lg font-bold text-[#1F3B5B]">
                      {apiResultado.nombre}
                    </h2>
                    <div className="mt-3 flex items-center justify-between border-t pt-3">
                      <span className="text-xs font-bold text-[#1E8449]">Medidor de Confianza: {apiResultado.confianza}</span>
                      <div className="flex space-x-1">
                        {apiResultado.confianza === "Alto" && (
                          <>
                            <span className="w-4 h-2 bg-[#1E8449] rounded-sm"></span>
                            <span className="w-4 h-2 bg-[#1E8449] rounded-sm"></span>
                            <span className="w-4 h-2 bg-[#1E8449] rounded-sm"></span>
                          </>
                        )}
                        {apiResultado.confianza === "Medio" && (
                          <>
                            <span className="w-4 h-2 bg-[#D68910] rounded-sm"></span>
                            <span className="w-4 h-2 bg-[#D68910] rounded-sm"></span>
                            <span className="w-4 h-2 bg-gray-200 rounded-sm"></span>
                          </>
                        )}
                        {apiResultado.confianza === "Bajo" && (
                          <>
                            <span className="w-4 h-2 bg-red-600 rounded-sm"></span>
                            <span className="w-4 h-2 bg-gray-200 rounded-sm"></span>
                            <span className="w-4 h-2 bg-gray-200 rounded-sm"></span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Bloque 1: Sobre este residuo (Párrafo corrido en fondo naranja claro) */}
                  <div className="bg-[#FDF0E6] p-5 rounded-xl border border-[#EE7623]/20">
                    <h3 className="text-xs font-bold text-[#EE7623] uppercase tracking-wider mb-2">Sobre este residuo</h3>
                    <p className="text-xs text-[#3F4A5A] leading-relaxed">
                      {apiResultado.narrativa}
                    </p>
                  </div>

                  {/* Bloque 2: Incompatibilidad Destacada en Rojo */}
                  <div className="bg-[#FADBD8] border-l-4 border-[#C0392B] p-5 rounded-r-xl">
                    <h3 className="text-xs font-bold text-[#C0392B] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4" />
                      No mezclar con
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {apiResultado.noMezclarCon.map((item, idx) => (
                        <span key={idx} className="bg-[#C0392B] text-white px-2.5 py-1 rounded-full text-xs font-bold">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Bloque 3: Para la Declaración */}
                  <div className="bg-white p-5 rounded-xl border border-[#E2E6EC] shadow-sm">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-sm font-bold text-[#1F3B5B]">Para la declaración</h3>
                      <button 
                        onClick={() => {
                          const text = `Categoría: ${apiResultado.categoria.nombre}\nClasificación: ${apiResultado.declaracion}\nClase Basilea: ${apiResultado.basilea}\nEstado físico: ${apiResultado.categoria.envase}\nUnidad: kg\nEnvase: ${apiResultado.envase}`;
                          navigator.clipboard.writeText(text);
                          alert("Datos de declaración copiados al portapapeles.");
                        }}
                        className="text-xs text-[#EE7623] font-bold flex items-center gap-1"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        Copiar todo
                      </button>
                    </div>

                    <div className="space-y-2 text-xs divide-y divide-[#E2E6EC]">
                      <div className="flex justify-between py-1.5">
                        <span className="text-[#6B7688]">Categoría interna</span>
                        <span className="font-bold text-[#1F3B5B]">{apiResultado.categoria.nombre}</span>
                      </div>
                      <div className="flex justify-between py-1.5">
                        <span className="text-[#6B7688]">Clasificación declaración</span>
                        <span className="font-bold text-[#1F3B5B]">{apiResultado.declaracion}</span>
                      </div>
                      <div className="flex justify-between py-1.5">
                        <span className="text-[#6B7688]">Clase Basilea</span>
                        <span className="font-bold text-[#1F3B5B]">{apiResultado.basilea}</span>
                      </div>
                      <div className="flex justify-between py-1.5">
                        <span className="text-[#6B7688]">Estado físico</span>
                        <span className="font-bold text-[#1F3B5B]">{estadoFisico}</span>
                      </div>
                      <div className="flex justify-between py-1.5">
                        <span className="text-[#6B7688]">Unidad</span>
                        <span className="font-bold text-[#1F3B5B]">kg</span>
                      </div>
                      <div className="flex justify-between py-1.5">
                        <span className="text-[#6B7688]">Envase</span>
                        <span className="font-bold text-[#1F3B5B]">{apiResultado.envase}</span>
                      </div>
                    </div>
                  </div>

                  {/* Botones al Fondo */}
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <button
                      onClick={() => setActiveScreen(4)}
                      className="bg-[#EE7623] text-white py-3.5 px-4 rounded-xl font-bold text-sm shadow-md min-h-[48px]"
                    >
                  Ver etiqueta (10×15cm)
                </button>
                <button
                  onClick={() => setActiveScreen(6)}
                  className="bg-[#1F3B5B] text-white py-3.5 px-4 rounded-xl font-bold text-sm shadow-md min-h-[48px]"
                >
                  Añadir a la declaración
                </button>
              </div>
            </>
          )}
        </>
      )}
    </main>
  )}


      {/* ═══════════════════════════════════════════════════════════════
          PANTALLA 4 — ETIQUETA IMPRIMIBLE (10×15 CM VERTICAL)
      ═══════════════════════════════════════════════════════════════ */}
      {activeScreen === 4 && (
        <main className="max-w-md mx-auto sm:max-w-xl px-4 py-6 text-center space-y-4">
          <h2 className="text-lg font-bold text-[#1F3B5B]">Vista previa de etiqueta oficial (10×15 cm)</h2>

          {/* RÓTULO IMPRIMIBLE DE ETIQUETA */}
          <div 
            id="label-printable"
            className="mx-auto bg-white border-4 border-[#EE7623] rounded-xl shadow-lg p-4 w-[320px] h-[480px] text-left relative flex flex-col justify-between"
          >
            {/* Franja Superior Naranja */}
            <div className="bg-[#EE7623] text-white text-center py-2 -mx-4 -mt-4 font-black tracking-widest text-lg">
              RESIDUO PELIGROSO
            </div>

            {/* Campos Subrayados */}
            <div className="space-y-2 text-xs mt-3">
              <div className="border-b border-gray-400 pb-1">
                <span className="text-gray-500 font-semibold">Estado:</span> <strong className="text-black">{estadoFisico}</strong>
              </div>
              <div className="border-b border-gray-400 pb-1">
                <span className="text-gray-500 font-semibold">Laboratorio:</span> <strong className="text-black">{laboratorio}</strong>
              </div>
              <div className="border-b border-gray-400 pb-1">
                <span className="text-gray-500 font-semibold">Responsable:</span> <strong className="text-black">{responsable}</strong>
              </div>
              <div className="border-b border-gray-400 pb-1">
                <span className="text-gray-500 font-semibold">Descripción:</span> <strong className="text-black text-[11px] block">{insumosList.join(", ")}</strong>
              </div>
              <div className="grid grid-cols-2 border-b border-gray-400 pb-1">
                <div><span className="text-gray-500 font-semibold">Cantidad:</span> <strong className="text-black">{pesoNetoKg} kg</strong></div>
                <div><span className="text-gray-500 font-semibold">pH:</span> <strong className="text-black">{ph || "N/A"}</strong></div>
              </div>
              <div className="border-b border-gray-400 pb-1">
                <span className="text-gray-500 font-semibold">Fecha:</span> <strong className="text-black">{fecha}</strong>
              </div>
              <div className="border-b border-gray-400 pb-1">
                <span className="text-gray-500 font-semibold">No mezclar con:</span> <strong className="text-red-700 text-[10px] block">ácidos concentrados, sulfuros, cianuros</strong>
              </div>
            </div>

            {/* Pictogramas GHS y QR */}
            <div className="flex justify-between items-end mt-4 pt-2 border-t border-gray-200">
              <div className="flex space-x-2">
                {/* Pictograma GHS 1: Calavera */}
                <div className="w-10 h-10 border-2 border-red-600 rotate-45 flex items-center justify-center bg-white">
                  <span className="-rotate-45 text-xs">💀</span>
                </div>
                {/* Pictograma GHS 2: Medio Ambiente */}
                <div className="w-10 h-10 border-2 border-red-600 rotate-45 flex items-center justify-center bg-white">
                  <span className="-rotate-45 text-xs">🐟</span>
                </div>
              </div>

              {/* QR Code */}
              <div className="w-14 h-14 bg-gray-900 text-white p-1 rounded flex items-center justify-center text-[8px] text-center font-mono">
                QR CODE ID: 11082026
              </div>
            </div>
          </div>

          {/* Botones Fuera de Etiqueta */}
          <div className="flex justify-center space-x-3 pt-4">
            <button
              onClick={handleImprimirEtiqueta}
              disabled={labelLoading || !apiResultado}
              className="bg-[#EE7623] hover:bg-[#d96516] disabled:bg-gray-400 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-bold text-sm shadow-md flex items-center space-x-2 transition"
            >
              {labelLoading ? (
                <>
                  <Loader className="w-4 h-4 animate-spin" />
                  <span>Preparando...</span>
                </>
              ) : (
                <>
                  <Printer className="w-4 h-4" />
                  <span>Imprimir Etiqueta</span>
                </>
              )}
            </button>
            <button
              onClick={handleDescargarEtiqueta}
              disabled={labelLoading || !apiResultado}
              className="bg-[#1F3B5B] hover:bg-[#152a43] disabled:bg-gray-400 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-bold text-sm shadow-md flex items-center space-x-2 transition"
            >
              {labelLoading ? (
                <>
                  <Loader className="w-4 h-4 animate-spin" />
                  <span>Descargando...</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Descargar PDF</span>
                </>
              )}
            </button>
          </div>

          {/* Error Message */}
          {labelError && !labelLoading && (
            <div className="bg-[#FADBD8] border-l-4 border-[#C0392B] p-4 rounded-r-xl">
              <p className="text-xs font-bold text-[#C0392B]">Error en la etiqueta</p>
              <p className="text-xs text-[#C0392B] mt-1">{labelError}</p>
            </div>
          )}
        </main>
      )}

      {/* ═══════════════════════════════════════════════════════════════
          PANTALLA 5 — PUNTO DE ACOPIO (VERIFICADOR DE COMPATIBILIDAD)
      ═══════════════════════════════════════════════════════════════ */}
      {activeScreen === 5 && (
        <main className="max-w-md mx-auto sm:max-w-3xl px-4 py-6 space-y-6">
          <h2 className="text-xl font-bold text-[#1F3B5B]">¿Puedo guardarlos juntos en el acopio?</h2>

          <div className="bg-white p-6 rounded-xl border border-[#E2E6EC] shadow-sm">
            <span className="text-xs font-bold text-[#6B7688] uppercase block mb-3">
              Selecciona residuos para verificar compatibilidad
            </span>

            <div className="space-y-3">
              {declaraciones.length === 0 ? (
                <p className="text-xs text-[#6B7688] bg-gray-50 rounded-lg p-3">
                  No hay declaraciones persistidas disponibles. Registra un residuo para poder verificarlo.
                </p>
              ) : (
                declaraciones.map((declaracion) => (
                  <label key={declaracion.id_residuo} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg border border-gray-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedAcopioResiduos.includes(declaracion.id_residuo)}
                      onChange={() => {
                        setSelectedAcopioResiduos((selected) => selected.includes(declaracion.id_residuo)
                          ? selected.filter((id) => id !== declaracion.id_residuo)
                          : [...selected, declaracion.id_residuo]);
                        setCompatibilidadResultado(null);
                      }}
                      className="w-5 h-5 accent-[#EE7623]"
                    />
                    <div className="text-xs">
                      <strong className="text-[#1F3B5B] block">{declaracion.id_residuo}: {declaracion.nombre_normalizado || declaracion.descripcion || declaracion.categoria_nombre}</strong>
                      <span className="text-[#D68910] font-semibold">Grupo: {declaracion.grupo_compatibilidad || "AISLAR"}</span>
                    </div>
                  </label>
                ))
              )}
            </div>

            {/* Botón para verificar */}
            <button
              onClick={handleVerificarCompatibilidad}
              disabled={compatibilidadLoading || selectedAcopioResiduos.length === 0}
              className="w-full bg-[#EE7623] hover:bg-[#d96516] disabled:bg-gray-400 disabled:cursor-not-allowed text-white py-3 rounded-lg font-bold text-sm shadow-md mt-4 flex items-center justify-center space-x-2 transition"
            >
              {compatibilidadLoading ? (
                <>
                  <Loader className="w-4 h-4 animate-spin" />
                  <span>Verificando compatibilidad...</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="w-4 h-4" />
                  <span>Verificar Compatibilidad</span>
                </>
              )}
            </button>

            {/* Error State */}
            {compatibilidadError && !compatibilidadLoading && (
              <div className="mt-4 bg-[#FADBD8] border-l-4 border-[#C0392B] p-4 rounded-r-xl">
                <p className="text-xs font-bold text-[#C0392B]">Error en la verificación</p>
                <p className="text-xs text-[#C0392B] mt-1">{compatibilidadError}</p>
              </div>
            )}

            {/* Loading State */}
            {compatibilidadLoading && (
              <div className="mt-4 bg-white p-4 rounded-lg border border-[#E2E6EC] text-center">
                <Loader className="w-6 h-6 animate-spin text-[#EE7623] mx-auto mb-2" />
                <p className="text-sm text-[#3F4A5A]">Analizando compatibilidad...</p>
              </div>
            )}

            {/* Result State */}
            {!compatibilidadLoading && compatibilidadResultado && (
              <div className="mt-6 p-4 rounded-xl border-l-4 bg-[#FADBD8] border-[#C0392B]">
                <div className="flex items-center space-x-2 text-[#C0392B] font-bold text-sm mb-2">
                  <ShieldAlert className="w-5 h-5" />
                  <span>Veredicto: {compatibilidadResultado.veredicto.toUpperCase()}</span>
                </div>

                {compatibilidadResultado.veredicto === "NUNCA" && (
                  <>
                    <p className="text-xs text-[#3F4A5A] mt-2 font-semibold">
                      ⚠️ Estos residuos NO pueden almacenarse juntos
                    </p>
                    {compatibilidadResultado.conflictos && (
                      <div className="mt-3 space-y-2">
                        {compatibilidadResultado.conflictos.map((conf, idx) => (
                          <div key={idx} className="text-xs bg-[#C0392B]/10 p-2 rounded">
                            <strong className="text-[#C0392B]">{conf.a} + {conf.b}</strong>
                            <p className="text-[#3F4A5A] mt-1">{conf.razon}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}

                {compatibilidadResultado.veredicto === "SEGREGAR" && (
                  <p className="text-xs text-[#3F4A5A] mt-2">
                    <strong>Acción requerida:</strong> {compatibilidadResultado.razon}
                  </p>
                )}

                {compatibilidadResultado.veredicto === "COMPATIBLE" && (
                  <div className="text-xs text-[#1E8449] mt-2 bg-[#D4EDDA] p-2 rounded">
                    ✅ Estos residuos pueden almacenarse en el mismo punto de acopio
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      )}

      {/* ═══════════════════════════════════════════════════════════════
          PANTALLA 6 — DECLARACIÓN DEL PERÍODO
      ═══════════════════════════════════════════════════════════════ */}
      {activeScreen === 6 && (
        <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-[#1F3B5B]">Declaración del Período</h2>
              <p className="text-xs text-[#6B7688]">Residuos acumulados para envío oficial a SUNAT / MINAM</p>
            </div>

            <div className="flex space-x-2 flex-wrap">
              <button
                onClick={handleExportarDeclaracion}
                disabled={exportLoading}
                className="bg-[#EE7623] hover:bg-[#d96516] disabled:bg-gray-400 disabled:cursor-not-allowed text-white px-4 py-2.5 rounded-lg text-xs font-bold shadow flex items-center space-x-1.5 transition"
              >
                {exportLoading ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin" />
                    <span>Generando...</span>
                  </>
                ) : (
                  <>
                    <FileSpreadsheet className="w-4 h-4" />
                    <span>Generar Excel oficial</span>
                  </>
                )}
              </button>

              <button
                onClick={() => handleExportarTraslado("Transportista Ejemplo")}
                disabled={exportTrasladoLoading}
                className="bg-[#1F3B5B] hover:bg-[#152a43] disabled:bg-gray-400 disabled:cursor-not-allowed text-white px-4 py-2.5 rounded-lg text-xs font-bold shadow flex items-center space-x-1.5 transition"
              >
                {exportTrasladoLoading ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin" />
                    <span>Generando...</span>
                  </>
                ) : (
                  <>
                    <FileSpreadsheet className="w-4 h-4" />
                    <span>Generar Traslado</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Error Messages */}
          {exportError && (
            <div className="bg-[#FADBD8] border-l-4 border-[#C0392B] p-4 rounded-r-xl">
              <p className="text-xs font-bold text-[#C0392B]">Error en la exportación</p>
              <p className="text-xs text-[#C0392B] mt-1">{exportError}</p>
            </div>
          )}

          {exportTrasladoError && (
            <div className="bg-[#FADBD8] border-l-4 border-[#C0392B] p-4 rounded-r-xl">
              <p className="text-xs font-bold text-[#C0392B]">Error en la exportación de traslado</p>
              <p className="text-xs text-[#C0392B] mt-1">{exportTrasladoError}</p>
            </div>
          )}

          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-xl border border-[#E2E6EC]">
              <span className="text-xs text-[#6B7688]">Total Residuos</span>
              <strong className="text-2xl font-bold text-[#1F3B5B] block mt-1">{declaraciones.length}</strong>
            </div>
            <div className="bg-white p-4 rounded-xl border border-[#E2E6EC]">
              <span className="text-xs text-[#6B7688]">Total Acumulado (kg)</span>
              <strong className="text-2xl font-bold text-[#EE7623] block mt-1">{pesoTotalKg.toFixed(2)} kg</strong>
              {volumenTotalL > 0 && (
                <span className="text-xs text-[#6B7688] block">+ {volumenTotalL.toFixed(2)} L declarados por volumen</span>
              )}
            </div>
            <div className="bg-white p-4 rounded-xl border border-[#E2E6EC]">
              <span className="text-xs text-[#6B7688]">Envases</span>
              <strong className="text-2xl font-bold text-[#1F3B5B] block mt-1">{declaraciones.length}</strong>
            </div>
          </div>
        </main>
      )}

      {/* ═══════════════════════════════════════════════════════════════
          PANTALLA 7 — PANEL DEL CSBQR
      ═══════════════════════════════════════════════════════════════ */}
      {activeScreen === 7 && (
        <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">
          <h2 className="text-xl font-bold text-[#1F3B5B]">Panel del Comité CSBQR</h2>

          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-xl border border-[#E2E6EC]">
              <span className="text-xs text-[#6B7688]">Escalamientos abiertos</span>
              <strong className="text-2xl font-bold text-[#C0392B] block mt-1">{escaladas}</strong>
            </div>
            <div className="bg-white p-4 rounded-xl border border-[#E2E6EC]">
              <span className="text-xs text-[#6B7688]">Residuos no identificados</span>
              <strong className="text-2xl font-bold text-[#D68910] block mt-1">{noIdentificadas}</strong>
            </div>
            <div className="bg-white p-4 rounded-xl border border-[#E2E6EC]">
              <span className="text-xs text-[#6B7688]">Declaraciones del mes</span>
              <strong className="text-2xl font-bold text-[#1E8449] block mt-1">{declaracionesDelMes.length}</strong>
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
