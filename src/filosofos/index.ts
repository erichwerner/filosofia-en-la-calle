// src/filosofos/index.ts
import type { PhilosopherProfile } from '../services/geminiService';
import { kantBase } from './kantBase';
import { millBase } from './millBase';
import { thoreauBase } from './thoreauBase';
import { hobbesBase } from './hobbesBase';
import { levinasBase } from './levinasBase';

export interface FilosofoBaseData {
  nombre: string;
  tono: string;
  reglas_dialecticas: string;
  conceptos: Record<string, string>;
  citas_textuales: string[];
}

export const BASES_FILOSOFOS: Record<string, FilosofoBaseData> = {
  kant: kantBase,
  mill: millBase,
  thoreau: thoreauBase,
  hobbes: hobbesBase,
  levinas: levinasBase,
};

export function obtenerBaseFilosofo(id?: string): FilosofoBaseData | null {
  if (!id) return null;
  return BASES_FILOSOFOS[id.toLowerCase()] ?? null;
}

const FILOSOFOS_POR_CAPITULO: Record<string, [string, string]> = {
  'cap-1': ['kant', 'mill'],
  'cap-2': ['thoreau', 'hobbes'],
  'cap-3': ['mill', 'levinas'],
};

const AVATARES_ACTIVOS = new Set(['kant', 'mill', 'thoreau', 'hobbes', 'levinas']);

export function obtenerParejaCapitulo(capituloId: string): {
  left: PhilosopherProfile;
  right: PhilosopherProfile;
} {
  const [leftId, rightId] = FILOSOFOS_POR_CAPITULO[capituloId] ?? ['kant', 'mill'];
  const leftBase = BASES_FILOSOFOS[leftId];
  const rightBase = BASES_FILOSOFOS[rightId];

  return {
    left: {
      id: leftId,
      nombre: leftBase.nombre,
      avatar: AVATARES_ACTIVOS.has(leftId) ? `/filosofos/${leftId}.png` : undefined,
    },
    right: {
      id: rightId,
      nombre: rightBase.nombre,
      avatar: AVATARES_ACTIVOS.has(rightId) ? `/filosofos/${rightId}.png` : undefined,
    },
  };
}