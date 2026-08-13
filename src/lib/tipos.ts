/**
 * Tipos canónicos de CLARA+.
 */

export type CategoriaId =
  | "acidos-corrosivos"
  | "bases-corrosivas"
  | "solventes-no-halogenados"
  | "solventes-halogenados"
  | "oxidantes"
  | "metales-pesados"
  | "envases-contaminados"
  | "aerosoles"
  | "solidos-contaminados"
  | "biocontaminados"
  | "punzocortantes"
  | "aceites-contaminados"
  | "raee"
  | "no-identificados"
  | "radiactivos";

export type Caracteristica =
  | "Explosivo"
  | "Inflamable"
  | "Oxidante"
  | "Tóxico"
  | "Infeccioso"
  | "Corrosivo"
  | "Reactivo"
  | "Ecotóxico"
  | "Radioactivo"
  | "Múltiple"
  | "En evaluación";

export type ClaseDeclaracion =
  | "Explosivos"
  | "Líquidos Inflamables"
  | "Sólidos Inflamables"
  | "Sustancias oxidantes y peróxidos orgánicos"
  | "Sustancias tóxicas e infecciosas"
  | "Sustancias corrosivas"
  | "Sustancias y objetos peligrosos diversos"
  | "En evaluación / consultar CSBQR";

export type GrupoCompatibilidad =
  | "ÁCIDO"
  | "BASE"
  | "INFLAMABLE"
  | "HALOGENADO"
  | "OXIDANTE"
  | "TÓXICO-METAL"
  | "BIOLÓGICO"
  | "PUNZOCORTANTE"
  | "ACEITE"
  | "PRESURIZADO"
  | "AISLAR"
  | "SEGÚN CONTAMINANTE"
  | "RADIACTIVO";

export type Veredicto = "NUNCA" | "SEGREGAR" | "COMPATIBLE";

// Solo dos estados: es lo que contemplan el formulario, el formato oficial y
// los 856 registros históricos. "Gel / Lodo" solo existía en esta interfaz.
export type EstadoFisico = "Líquido" | "Sólido";
export type Origen = "Académico" | "Proyecto" | "Otros";
// El formato oficial acepta ambas. 277 de los 856 registros históricos usan L.
export type Unidad = "Kg" | "L";
export type ModoMedicion = "pesaje" | "declarada";
export type Confianza = "Alto" | "Medio" | "Bajo";

export type PictogramaGHS =
  | "corrosion"
  | "llama"
  | "llama-sobre-circulo"
  | "calavera"
  | "exclamacion"
  | "medio-ambiente"
  | "peligro-salud"
  | "bomba-explotando"
  | "cilindro-gas"
  | "riesgo-biologico";

export interface Categoria {
  id: CategoriaId;
  n: number;
  nombre: string;
  caracteristica: Caracteristica;
  grupo: GrupoCompatibilidad;
  noAlmacenarCon: string;
  envase: string;
  declaracion: ClaseDeclaracion;
  basilea: string;
  nota: string;
  formaNombre: string;
}

export interface EntradaResiduo {
  dependencia: string;
  laboratorio: string;
  actividad: string;
  origen: Origen;
  responsable: string;
  elaboradoPor?: string;
  fecha: string;
  descripcion: string;
  insumos: string[];
  estadoFisico: EstadoFisico;
  /**
   * Modo pesaje: peso bruto medido en balanza, en GRAMOS. El peso neto lo
   * calcula el backend en un único lugar; enviar aquí un peso ya neto hace que
   * la tara se descuente dos veces.
   *
   * Modo declaración directa: se omite el peso bruto y se indican `cantidad` y
   * `unidad`. Es el único modo con el que se puede declarar volumen.
   *
   * Hay que usar uno u otro, no ambos.
   */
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

export interface Resultado {
  idResiduo: string;
  nombre: string;
  categoria: Categoria;
  caracteristica: Caracteristica;
  declaracion: ClaseDeclaracion;
  basilea: string;
  grupo: GrupoCompatibilidad;
  noMezclarCon: string[];
  envase: string;
  observaciones: string[];
  confianza: Confianza;
  narrativa: string;
  pictogramas: PictogramaGHS[];
  escalar: boolean;
  fecha: string;
  cantidad: number;
  unidad: Unidad;
  modoMedicion: ModoMedicion;
  laboratorio: string;
  dependencia: string;
  responsable: string;
}
