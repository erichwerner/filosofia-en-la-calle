import type { TerminoGlosario } from './types';

export type { TerminoGlosario };

interface ModuloCapitulo {
  default?: unknown;
  [clave: string]: unknown;
}

const modulosCapitulos = import.meta.glob<ModuloCapitulo>('./capitulos/capitulo*.ts', {
  eager: false
});

const cacheGlosarios = new Map<string, TerminoGlosario[]>();

function extraerTerminos(modulo: ModuloCapitulo): TerminoGlosario[] {
  const candidatos = [modulo.default, ...Object.values(modulo)];

  for (const valor of candidatos) {
    if (Array.isArray(valor)) {
      return valor as TerminoGlosario[];
    }
    if (valor && typeof valor === 'object') {
      const obj = valor as Record<string, unknown>;
      for (const campo of ['glosario', 'terminos', 'recursos', 'referencias']) {
        if (Array.isArray(obj[campo])) {
          return obj[campo] as TerminoGlosario[];
        }
      }
    }
  }

  return [];
}

function normalizarNumeroCapitulo(capituloId: string): string | null {
  const match = capituloId.match(/\d+/);
  return match ? String(Number(match[0])) : null;
}

export async function cargarGlosarioCapitulo(capituloId: string): Promise<TerminoGlosario[]> {
  const num = normalizarNumeroCapitulo(capituloId);
  if (!num) return [];

  const cacheKey = `cap-${num}`;
  const cached = cacheGlosarios.get(cacheKey);
  if (cached) return cached;

  const clavesCandidatas = [
    `./capitulos/capitulo${num}.ts`,
    `./capitulos/capitulo_${num}.ts`,
    `./capitulos/capitulo-${num}.ts`
  ];

  const rutaEncontrada =
    clavesCandidatas.find((clave) => clave in modulosCapitulos) ??
    Object.keys(modulosCapitulos).find((ruta) => {
      const m = ruta.match(/capitulo[^0-9]*(\d+)\.ts$/i);
      return m ? String(Number(m[1])) === num : false;
    });

  if (!rutaEncontrada) return [];

  const loader = modulosCapitulos[rutaEncontrada];
  const modulo = await loader();
  const terminos = extraerTerminos(modulo);
  cacheGlosarios.set(cacheKey, terminos);
  return terminos;
}