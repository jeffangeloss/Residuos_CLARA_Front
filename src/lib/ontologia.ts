/**
 * Contenido de referencia de las 15 categorías ULima.
 *
 * NO es fuente de verdad para clasificar ni para evaluar compatibilidad: de eso
 * responde el backend, que resuelve contra `core/classifier.py` y la tabla
 * `reglas_incompatibilidad`. Este archivo solo aporta texto de apoyo para la
 * interfaz.
 *
 * Al 2026-08-13 sus identificadores, grupos de compatibilidad y códigos Basilea
 * coinciden con la ontología del backend. Los campos `nota` y `formaNombre` no
 * tienen equivalente en el backend todavía; ese es el motivo por el que el
 * archivo se conserva. Lo correcto es llevarlos al backend y exponer un
 * catálogo por API, de modo que esta copia pueda desaparecer y deje de existir
 * el riesgo de que ambas versiones se separen sin que nadie lo note.
 */
import type { Categoria, CategoriaId } from "./tipos";

export const CATEGORIAS: Record<CategoriaId, Categoria> = {
  "acidos-corrosivos": {
    id: "acidos-corrosivos",
    n: 1,
    nombre: "Ácidos corrosivos",
    caracteristica: "Corrosivo",
    grupo: "ÁCIDO",
    noAlmacenarCon: "bases, metales, oxidantes, cianuros y sulfuros",
    envase: "bidón o frasco de plástico rígido resistente a ácidos, con tapa hermética y contención secundaria",
    declaracion: "Sustancias corrosivas",
    basilea: "H8",
    nota: "no neutralizar sin autorización; segregar de bases.",
    formaNombre: "Solución residual de [ácido]..."
  },
  "bases-corrosivas": {
    id: "bases-corrosivas",
    n: 2,
    nombre: "Bases corrosivas",
    caracteristica: "Corrosivo",
    grupo: "BASE",
    noAlmacenarCon: "ácidos, metales anfóteros (Al, Zn), oxidantes",
    envase: "bidón o frasco de plástico rígido resistente a químicos, con tapa hermética y contención secundaria",
    declaracion: "Sustancias corrosivas",
    basilea: "H8",
    nota: "segregar de ácidos aunque parezcan compatibles.",
    formaNombre: "Solución residual básica de [base]..."
  },
  "solventes-no-halogenados": {
    id: "solventes-no-halogenados",
    n: 3,
    nombre: "Solventes no halogenados",
    caracteristica: "Inflamable",
    grupo: "INFLAMABLE",
    noAlmacenarCon: "oxidantes, ácidos/bases fuertes, fuentes de ignición",
    envase: "frasco de vidrio ámbar o contenedor metálico con toma a tierra",
    declaracion: "Líquidos Inflamables",
    basilea: "H3",
    nota: "mantener alejado de chispa y calor.",
    formaNombre: "Mezcla de solventes orgánicos no halogenados..."
  },
  "solventes-halogenados": {
    id: "solventes-halogenados",
    n: 4,
    nombre: "Solventes halogenados",
    caracteristica: "Tóxico",
    grupo: "HALOGENADO",
    noAlmacenarCon: "oxidantes, metales reactivos, solventes no halogenados",
    envase: "frasco de vidrio ámbar resistente con etiqueta especial de halogenados",
    declaracion: "Sustancias tóxicas e infecciosas",
    basilea: "H11",
    nota: "no mezclar con no halogenados por costo de disposición.",
    formaNombre: "Solvente residual halogenado..."
  },
  "oxidantes": {
    id: "oxidantes",
    n: 5,
    nombre: "Sustancias oxidantes",
    caracteristica: "Oxidante",
    grupo: "OXIDANTE",
    noAlmacenarCon: "inflamables, orgánicos, reductores, ácidos concentrados",
    envase: "frasco de vidrio o plástico compatible con contención secundaria",
    declaracion: "Sustancias oxidantes y peróxidos orgánicos",
    basilea: "H5.1",
    nota: "riesgo alto de reacción exotérmica con combustibles.",
    formaNombre: "Residuo oxidante de [sustancia]..."
  },
  "metales-pesados": {
    id: "metales-pesados",
    n: 6,
    nombre: "Residuos con metales pesados",
    caracteristica: "Tóxico",
    grupo: "TÓXICO-METAL",
    noAlmacenarCon: "ácidos concentrados (movilizan metal), cianuros",
    envase: "frasco hermético con contención secundaria y rotulado del metal",
    declaracion: "Sustancias tóxicas e infecciosas",
    basilea: "H11 / H12",
    nota: "rotular siempre el símbolo químico del metal (Cu, Fe, Pb, etc.).",
    formaNombre: "Solución residual con trazas de metales..."
  },
  "envases-contaminados": {
    id: "envases-contaminados",
    n: 7,
    nombre: "Envases vacíos contaminados",
    caracteristica: "Tóxico",
    grupo: "SEGÚN CONTAMINANTE",
    noAlmacenarCon: "incompatibles del último reactivo contenido",
    envase: "bolsa roja/amarilla de polietileno de alta densidad o caja etiquetada",
    declaracion: "Sustancias y objetos peligrosos diversos",
    basilea: "H13",
    nota: "mantener cerrados y con etiqueta original inutilizada.",
    formaNombre: "Envases vacíos contaminados con..."
  },
  "aerosoles": {
    id: "aerosoles",
    n: 8,
    nombre: "Aerosoles y presurizados",
    caracteristica: "Inflamable",
    grupo: "PRESURIZADO",
    noAlmacenarCon: "fuentes de calor, chispas, ácidos, luz solar directa",
    envase: "caja o contenedor rígido perforado con ventilación",
    declaracion: "Líquidos Inflamables",
    basilea: "H3",
    nota: "nunca perforar ni incinerar en laboratorio.",
    formaNombre: "Aerosoles usados y lata presurizada de..."
  },
  "solidos-contaminados": {
    id: "solidos-contaminados",
    n: 9,
    nombre: "Sólidos contaminados",
    caracteristica: "Tóxico",
    grupo: "SEGÚN CONTAMINANTE",
    noAlmacenarCon: "según reactivo impregnado (evitar oxidantes si es orgánico)",
    envase: "bolsa plástica gruesa dentro de tambor de polietileno",
    declaracion: "Sustancias y objetos peligrosos diversos",
    basilea: "H11",
    nota: "incluye guantes, papel de filtro y pipetas desechables.",
    formaNombre: "Material sólido impregnado con..."
  },
  "biocontaminados": {
    id: "biocontaminados",
    n: 10,
    nombre: "Residuos biocontaminados",
    caracteristica: "Infeccioso",
    grupo: "BIOLÓGICO",
    noAlmacenarCon: "residuos químicos, reactivos corrosivos, punzocortantes fuera de caja",
    envase: "bolsa roja de bioseguridad autoclavable",
    declaracion: "Sustancias tóxicas e infecciosas",
    basilea: "H6.2",
    nota: "tratar o autoclavar según protocolo CSBQR.",
    formaNombre: "Material biocontaminado de..."
  },
  "punzocortantes": {
    id: "punzocortantes",
    n: 11,
    nombre: "Objetos punzocortantes",
    caracteristica: "Infeccioso",
    grupo: "PUNZOCORTANTE",
    noAlmacenarCon: "bolsas suaves, líquidos libres",
    envase: "caja rígida amarilla de polipropileno resistente a punciones",
    declaracion: "Sustancias tóxicas e infecciosas",
    basilea: "H6.2",
    nota: "llenar hasta 3/4 partes máximo.",
    formaNombre: "Agujas, bisturís y punzocortantes de..."
  },
  "aceites-contaminados": {
    id: "aceites-contaminados",
    n: 12,
    nombre: "Aceites usados y lubricantes",
    caracteristica: "Inflamable",
    grupo: "ACEITE",
    noAlmacenarCon: "oxidantes, solventes clorados, fuentes de calor",
    envase: "bidón plástico o metálico de 5 a 20 galones hermético",
    declaracion: "Sustancias y objetos peligrosos diversos",
    basilea: "H3",
    nota: "evitar mezcla con agua o solventes.",
    formaNombre: "Aceite mineral/sintético usado..."
  },
  "raee": {
    id: "raee",
    n: 13,
    nombre: "Residuos de aparatos eléctricos (RAEE)",
    caracteristica: "Ecotóxico",
    grupo: "SEGÚN CONTAMINANTE",
    noAlmacenarCon: "humedad, reactivos corrosivos",
    envase: "caja de cartón reforzado o palet acordonado",
    declaracion: "Sustancias y objetos peligrosos diversos",
    basilea: "H11",
    nota: "desconectar baterías antes de acopiar.",
    formaNombre: "Equipos electrónicos en desuso..."
  },
  "no-identificados": {
    id: "no-identificados",
    n: 14,
    nombre: "No identificado / En evaluación",
    caracteristica: "En evaluación",
    grupo: "AISLAR",
    noAlmacenarCon: "CUALQUIER OTRO RESIDUO",
    envase: "recipiente hermético con contención secundaria transparente y etiqueta de advertencia",
    declaracion: "En evaluación / consultar CSBQR",
    basilea: "A1180",
    nota: "AISLAR DE INMEDIATO. Requiere evaluación por el CSBQR.",
    formaNombre: "Residuo químico no identificado..."
  },
  "radiactivos": {
    id: "radiactivos",
    n: 15,
    nombre: "Residuos radioactivos",
    caracteristica: "Radioactivo",
    grupo: "RADIACTIVO",
    noAlmacenarCon: "CUALQUIER OTRO RESIDUO",
    envase: "contenedor blindado de plomo según isótopo",
    declaracion: "En evaluación / consultar CSBQR",
    basilea: "IPEN",
    nota: "notificación inmediata al Oficial de Radioprotección.",
    formaNombre: "Muestra con actividad radiactiva..."
  }
};
