"""
Catálogos Oficiales Extraídos de DB_DeclaraciónResiduosPeligrosos.xlsx (102 Registros Reales)
"""

export interface Laboratorio {
  id: string;
  nombre: string;
  dependencia: string;
}

export const DEPENDENCIAS = [
  "Ingeniería Industrial",
  "Ingeniería Civil",
  "Ingeniería Ambiental",
  "Ingeniería de Sistemas",
  "Ingeniería Mecatrónica",
  "Tópico",
  "Departamento Médico",
  "Departamento de Mantenimiento",
  "Pavimentos",
  "Geotecnia",
  "Hidráulica"
];

export const LABORATORIOS_POR_DEPENDENCIA: Record<string, string[]> = {
  "Ingeniería Industrial": [
    "Química General",
    "Docimasia",
    "Alimentos Funcionales",
    "Manufactura FABLAB",
    "Máquinas e Instrumentos",
    "Química Industrial",
    "Química Analítica",
    "Ingeniería Eléctrica",
    "Operaciones Unitarias"
  ],
  "Ingeniería Civil": [
    "Laboratorio de Pavimentos (LP)",
    "Laboratorio de Estructuras (LE)",
    "Laboratorio de Geotecnia (LG)",
    "Laboratorio de Ingeniería Ambiental (LIA)",
    "Hidráulica"
  ],
  "Ingeniería Ambiental": [
    "Laboratorio de Ingeniería Ambiental (LIA)",
    "Calidad de Agua y Aire",
    "Microbiología Ambiental"
  ],
  "Tópico": [
    "Tópico Campus ULima",
    "Atención Médica Primaria"
  ],
  "Departamento Médico": [
    "Tópico Principal",
    "Laboratorio Clínico Preventivo"
  ],
  "Departamento de Mantenimiento": [
    "Almacén Central de Mantenimiento",
    "Taller de Pintura y Solventes"
  ]
};
