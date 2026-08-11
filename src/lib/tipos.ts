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

export type EstadoFisico = "Líquido" | "Sólido" | "Gel / Lodo";
export type Origen = "Académico" | "Proyecto" | "Otros";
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
  cantidadKg?: number;
  taraG?: number;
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
  cantidadKg: number;
  laboratorio: string;
  dependencia: string;
  responsable: string;
}
