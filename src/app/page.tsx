"use client";

import React, { useState } from "react";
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
  FileText
} from "lucide-react";

import { CATEGORIAS } from "@/lib/ontologia";
import { PARES_PROHIBIDOS } from "@/lib/matriz";
import { DEPENDENCIAS, LABORATORIOS_POR_DEPENDENCIA } from "@/lib/catalogos";
import type { EntradaResiduo, Resultado, CategoriaId } from "@/lib/tipos";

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
  const [estadoFisico, setEstadoFisico] = useState<"Líquido" | "Sólido" | "Gel / Lodo">("Líquido");
  const [pesoBrutoG, setPesoBrutoG] = useState<number>(2600); // 2.6 kg bruto
  const [taraG, setTaraG] = useState<number>(200); // 200 g tara
  const [ph, setPh] = useState<string>("3.5");
  const [fotoAdjunta, setFotoAdjunta] = useState<boolean>(true);

  // Estado del Resultado (Pantalla 3)
  const [esNoIdentificado, setEsNoIdentificado] = useState<boolean>(false);
  const [copiadoIdx, setCopiadoIdx] = useState<number | null>(null);

  // Estado del Punto de Acopio (Pantalla 5)
  const [selectedAcopioResiduos, setSelectedAcopioResiduos] = useState<string[]>(["RES-01", "RES-02"]);

  // Cálculo del peso neto
  const pesoNetoG = Math.max(0, pesoBrutoG - taraG);
  const pesoNetoKg = (pesoNetoG / 1000).toFixed(2);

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

  // Simulación de clasificación al pulsar "Clasificar"
  const handleClasificar = () => {
    if (desconocido) {
      setEsNoIdentificado(true);
    } else {
      setEsNoIdentificado(false);
    }
    setActiveScreen(3); // Pasa a la pantalla 3 (Resultado)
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
              <span className="text-3xl font-bold text-[#1F3B5B] mt-1 block">12</span>
            </div>
            <div className="bg-white p-4 rounded-xl border border-[#E2E6EC] shadow-sm">
              <span className="text-xs text-[#6B7688] font-medium block uppercase tracking-wider">
                Pendientes de recojo
              </span>
              <span className="text-3xl font-bold text-[#D68910] mt-1 block">3</span>
            </div>
          </div>

          {/* Lista de Declaraciones Recientes */}
          <div className="mt-8">
            <h2 className="text-lg font-bold text-[#1F3B5B] mb-3">Declaraciones recientes</h2>
            
            <div className="space-y-3">
              {/* Ejemplo Real 1 */}
              <div 
                onClick={() => setActiveScreen(3)}
                className="bg-white p-4 rounded-xl border border-[#E2E6EC] shadow-sm hover:border-[#EE7623] transition cursor-pointer"
              >
                <div className="flex justify-between items-start">
                  <span className="text-xs font-mono font-bold text-[#1F3B5B]">11082026-TOXI-001</span>
                  <span className="text-xs text-[#6B7688]">11 ago</span>
                </div>
                <h3 className="font-semibold text-sm text-[#1F3B5B] mt-1">
                  Solución residual de sulfato de hierro(II) con trazas de cobre(II)
                </h3>
                <div className="flex items-center justify-between mt-3">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#FCF3CF] text-[#D68910]">
                    ● Metales pesados
                  </span>
                  <span className="text-sm font-bold text-[#3F4A5A]">2,4 kg</span>
                </div>
              </div>

              {/* Ejemplo Real 2 */}
              <div 
                onClick={() => setActiveScreen(3)}
                className="bg-white p-4 rounded-xl border border-[#E2E6EC] shadow-sm hover:border-[#EE7623] transition cursor-pointer"
              >
                <div className="flex justify-between items-start">
                  <span className="text-xs font-mono font-bold text-[#1F3B5B]">10082026-CORR-003</span>
                  <span className="text-xs text-[#6B7688]">10 ago</span>
                </div>
                <h3 className="font-semibold text-sm text-[#1F3B5B] mt-1">
                  Solución residual de ácido sulfúrico al 5 %
                </h3>
                <div className="flex items-center justify-between mt-3">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#FADBD8] text-[#C0392B]">
                    ● Ácidos corrosivos
                  </span>
                  <span className="text-sm font-bold text-[#3F4A5A]">1,8 kg</span>
                </div>
              </div>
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
                  {(["Líquido", "Sólido", "Gel / Lodo"] as const).map((ef) => (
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
                className="w-full bg-[#EE7623] hover:bg-[#d96516] text-white py-4 rounded-xl font-bold text-base shadow-md mt-4 flex items-center justify-center space-x-2 min-h-[48px]"
              >
                <Sparkles className="w-5 h-5" />
                <span>Clasificar Residuo</span>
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
          {/* Switch de Variante de Riesgo (Demo) */}
          <div className="bg-white p-3 rounded-lg border border-[#E2E6EC] flex items-center justify-between text-xs">
            <span className="font-semibold text-[#6B7688]">Probar variante:</span>
            <button
              onClick={() => setEsNoIdentificado(!esNoIdentificado)}
              className={`px-3 py-1 rounded font-bold transition ${
                esNoIdentificado ? "bg-[#D68910] text-white" : "bg-gray-100 text-[#3F4A5A]"
              }`}
            >
              {esNoIdentificado ? "Variante: No Identificado" : "Variante: Clasificado Normal"}
            </button>
          </div>

          {/* VARIANTE DE RIESGO: NO IDENTIFICADO */}
          {esNoIdentificado ? (
            <div className="space-y-4">
              <div className="bg-[#FCF3CF] border-l-4 border-[#D68910] p-4 rounded-r-xl">
                <div className="flex items-center space-x-2 text-[#D68910] font-bold text-sm">
                  <AlertTriangle className="w-5 h-5" />
                  <span>Aísla este envase y no lo muevas. Requiere confirmación del CSBQR</span>
                </div>
                <button
                  onClick={() => alert("Notificación enviada al Comité CSBQR.")}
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
                  Solución residual de sulfato de hierro(II) con trazas de cobre(II), ~0,1 mol/L
                </h2>
                <div className="mt-3 flex items-center justify-between border-t pt-3">
                  <span className="text-xs font-bold text-[#1E8449]">Medidor de Confianza: ALTO</span>
                  <div className="flex space-x-1">
                    <span className="w-4 h-2 bg-[#1E8449] rounded-sm"></span>
                    <span className="w-4 h-2 bg-[#1E8449] rounded-sm"></span>
                    <span className="w-4 h-2 bg-[#1E8449] rounded-sm"></span>
                  </div>
                </div>
              </div>

              {/* Bloque 1: Sobre este residuo (Párrafo corrido en fondo naranja claro) */}
              <div className="bg-[#FDF0E6] p-5 rounded-xl border border-[#EE7623]/20">
                <h3 className="text-xs font-bold text-[#EE7623] uppercase tracking-wider mb-2">Sobre este residuo</h3>
                <p className="text-xs text-[#3F4A5A] leading-relaxed">
                  Es una solución de sulfato de hierro con trazas de cobre, del decantado de una recuperación de cobre metálico. Se considera peligrosa porque el cobre disuelto es tóxico para los organismos acuáticos, así que no debe llegar al desagüe. Hacia adelante, recuperar más cobre reduciría lo que termina como residuo.
                </p>
              </div>

              {/* Bloque 2: Incompatibilidad Destacada en Rojo */}
              <div className="bg-[#FADBD8] border-l-4 border-[#C0392B] p-5 rounded-r-xl">
                <h3 className="text-xs font-bold text-[#C0392B] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4" />
                  No mezclar con
                </h3>
                <div className="flex flex-wrap gap-2">
                  <span className="bg-[#C0392B] text-white px-2.5 py-1 rounded-full text-xs font-bold">ácidos concentrados</span>
                  <span className="bg-[#C0392B] text-white px-2.5 py-1 rounded-full text-xs font-bold">sulfuros</span>
                  <span className="bg-[#C0392B] text-white px-2.5 py-1 rounded-full text-xs font-bold">cianuros</span>
                  <span className="bg-[#C0392B] text-white px-2.5 py-1 rounded-full text-xs font-bold">otros metales</span>
                </div>
              </div>

              {/* Bloque 3: Para la Declaración */}
              <div className="bg-white p-5 rounded-xl border border-[#E2E6EC] shadow-sm">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-sm font-bold text-[#1F3B5B]">Para la declaración</h3>
                  <button 
                    onClick={() => alert("Datos de declaración copiados al portapapeles.")}
                    className="text-xs text-[#EE7623] font-bold flex items-center gap-1"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copiar todo
                  </button>
                </div>

                <div className="space-y-2 text-xs divide-y divide-[#E2E6EC]">
                  <div className="flex justify-between py-1.5">
                    <span className="text-[#6B7688]">Categoría interna</span>
                    <span className="font-bold text-[#1F3B5B]">Residuos con metales pesados</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-[#6B7688]">Clasificación declaración</span>
                    <span className="font-bold text-[#1F3B5B]">Sustancias tóxicas e infecciosas</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-[#6B7688]">Clase Basilea</span>
                    <span className="font-bold text-[#1F3B5B]">H11 / H12</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-[#6B7688]">Estado físico</span>
                    <span className="font-bold text-[#1F3B5B]">Líquido</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-[#6B7688]">Unidad</span>
                    <span className="font-bold text-[#1F3B5B]">kg</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-[#6B7688]">Envase</span>
                    <span className="font-bold text-[#1F3B5B]">frasco hermético con contención secundaria</span>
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
              onClick={() => window.print()}
              className="bg-[#EE7623] text-white px-6 py-3 rounded-lg font-bold text-sm shadow-md flex items-center space-x-2 min-h-[48px]"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir Etiqueta</span>
            </button>
            <button
              onClick={() => alert("Descargando archivo PDF de etiqueta 10x15 cm...")}
              className="bg-[#1F3B5B] text-white px-6 py-3 rounded-lg font-bold text-sm shadow-md flex items-center space-x-2 min-h-[48px]"
            >
              <Download className="w-4 h-4" />
              <span>Descargar PDF</span>
            </button>
          </div>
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
              <label className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg border border-gray-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedAcopioResiduos.includes("RES-01")}
                  onChange={() => setSelectedAcopioResiduos(["RES-01", "RES-02"])}
                  className="w-5 h-5 accent-[#EE7623]"
                />
                <div className="text-xs">
                  <strong className="text-[#1F3B5B] block">RES-01: Ácido Sulfúrico 5%</strong>
                  <span className="text-[#C0392B] font-semibold">Grupo: ÁCIDO</span>
                </div>
              </label>

              <label className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg border border-gray-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedAcopioResiduos.includes("RES-02")}
                  onChange={() => setSelectedAcopioResiduos(["RES-01"])}
                  className="w-5 h-5 accent-[#EE7623]"
                />
                <div className="text-xs">
                  <strong className="text-[#1F3B5B] block">RES-02: Solución de Cobre con Metales</strong>
                  <span className="text-[#D68910] font-semibold">Grupo: TÓXICO-METAL</span>
                </div>
              </label>
            </div>

            {/* Panel de Veredicto */}
            <div className="mt-6 p-4 rounded-xl border border-[#C0392B] bg-[#FADBD8]">
              <div className="flex items-center space-x-2 text-[#C0392B] font-bold text-sm">
                <ShieldAlert className="w-5 h-5" />
                <span>Veredicto: NUNCA juntos</span>
              </div>
              <p className="text-xs text-[#3F4A5A] mt-2">
                <strong>Razón del CSBQR:</strong> Los ácidos con metales pesados reaccionan movilizando el metal solubilizado y generando gases peligrosos. Deben mantenerse en contenciones secundarias separadas.
              </p>
            </div>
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

            <div className="flex space-x-2">
              <button
                onClick={() => alert("Generando Formato de Declaración Excel 2026/v3 con fotos insertadas...")}
                className="bg-[#EE7623] text-white px-4 py-2.5 rounded-lg text-xs font-bold shadow flex items-center space-x-1.5 min-h-[48px]"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Generar Excel oficial</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-xl border border-[#E2E6EC]">
              <span className="text-xs text-[#6B7688]">Total Residuos</span>
              <strong className="text-2xl font-bold text-[#1F3B5B] block mt-1">14</strong>
            </div>
            <div className="bg-white p-4 rounded-xl border border-[#E2E6EC]">
              <span className="text-xs text-[#6B7688]">Total Acumulado (kg)</span>
              <strong className="text-2xl font-bold text-[#EE7623] block mt-1">38,6 kg</strong>
            </div>
            <div className="bg-white p-4 rounded-xl border border-[#E2E6EC]">
              <span className="text-xs text-[#6B7688]">Envases</span>
              <strong className="text-2xl font-bold text-[#1F3B5B] block mt-1">14</strong>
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
              <strong className="text-2xl font-bold text-[#C0392B] block mt-1">2</strong>
            </div>
            <div className="bg-white p-4 rounded-xl border border-[#E2E6EC]">
              <span className="text-xs text-[#6B7688]">Residuos no identificados</span>
              <strong className="text-2xl font-bold text-[#D68910] block mt-1">5</strong>
            </div>
            <div className="bg-white p-4 rounded-xl border border-[#E2E6EC]">
              <span className="text-xs text-[#6B7688]">Declaraciones del mes</span>
              <strong className="text-2xl font-bold text-[#1E8449] block mt-1">47</strong>
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
