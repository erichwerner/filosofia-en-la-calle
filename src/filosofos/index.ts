// src/filosofos/index.ts
import type { PhilosopherProfile } from '../services/geminiService';
import { kantBase } from './kantBase';
import { millBase } from './millBase';
import { thoreauBase } from './thoreauBase';
import { hobbesBase } from './hobbesBase';
import { levinasBase } from './levinasBase';
import { arendtBase } from './arendtBase';
import { socratesBase } from './socratesBase';
import { trasimacoBase } from './trasimacoBase';
import { marcelBase } from './marcelBase';
import { cioranBase } from './cioranBase';
import { maquiaveloBase } from './maquiaveloBase';
import { mariasBase } from './mariasBase';
import { thomsonBase } from './thomsonBase';
import { adornoBase } from './adornoBase';
import { gorgiasBase } from './gorgiasBase';
import { rawlsBase } from './rawlsBase';
import { randBase } from './randBase';
import { singerBase } from './singerBase';
import { descartesBase } from './descartesBase';
import { comteBase } from './comteBase';
import { jonasBase } from './jonasBase';

export interface NucleoConceptual {
  eje: string;
  sentido_estricto: string;
  no_confundir_con: string;
  convoca_a: string[];
  operacion_en_contexto: string;
}

export interface FilosofoBaseData {
  nombre: string;
  tono: string;
  reglas_dialecticas: string;
  limites_doctrinales?: string[];
  nucleos_conceptuales?: NucleoConceptual[];
  conceptos: Record<string, string>;
  citas_textuales: string[];
}

export interface OpcionesParejaCapitulo {
  contextoCapitulo?: string;
  retoCapitulo?: string;
}

export interface PerfilAgora extends PhilosopherProfile {
  matizCapitulo?: string;
  objectPosition?: string;
  playbackRate?: number;
  ficha?: string;
}

export const BASES_FILOSOFOS: Record<string, FilosofoBaseData> = {
  kant: kantBase,
  mill: millBase,
  thoreau: thoreauBase,
  hobbes: hobbesBase,
  levinas: levinasBase,
  arendt: arendtBase,
  socrates: socratesBase,
  trasimaco: trasimacoBase,
  marcel: marcelBase,
  cioran: cioranBase,
  maquiavelo: maquiaveloBase,
  marias: mariasBase,
  thomson: thomsonBase,
  adorno: adornoBase,
  gorgias: gorgiasBase,
  rawls: rawlsBase,
  rand: randBase,
  singer: singerBase,
  descartes: descartesBase,
  comte: comteBase,
  jonas: jonasBase,
};

export function obtenerBaseFilosofo(id?: string): FilosofoBaseData | null {
  if (!id) return null;
  if (BASES_FILOSOFOS[id]) return BASES_FILOSOFOS[id];
  const target = id.toLowerCase();
  const matchKey = Object.keys(BASES_FILOSOFOS).find((k) => k.toLowerCase() === target);
  return matchKey ? BASES_FILOSOFOS[matchKey] : null;
}

export const FILOSOFOS_POR_CAPITULO: Record<string, [string, string]> = {
  'cap-1': ['kant', 'mill'],
  'cap-2': ['thoreau', 'hobbes'],
  'cap-3': ['mill', 'levinas'],
  'cap-4': ['arendt', 'maquiavelo'],
  'cap-5': ['socrates', 'trasimaco'],
  'cap-6': ['marcel', 'cioran'],
  'cap-7': ['pascal', 'russell'],
  'cap-8': ['escohotado', 'epicuro'],
  'cap-9': ['diogenes', 'descartes'],
  'cap-10': ['sartre', 'spinoza'],
  'cap-11': ['boecio', 'leibniz'],
  'cap-12': ['lyotard', 'fukuyama'],
  'cap-13': ['marcoAurelio', 'nietzsche'],
  'cap-14': ['epicteto', 'buda'],
  'cap-15': ['epicuro', 'heidegger'],
  'cap-16': ['thoreau', 'aristoteles'],
  'cap-17': ['fromm', 'aristoteles'],
  'cap-18': ['descartes', 'hume'],
  'cap-19': ['weil', 'gramsci'],
  'cap-20': ['beauvoir', 'ortega'],
  'cap-21': ['platon', 'schopenhauer'],
  'cap-22': ['proudhon', 'locke'],
  'cap-23': ['russell', 'wittgenstein'],
  'cap-24': ['marias', 'thomson'],
  'cap-25': ['gorgias', 'adorno'],
  'cap-26': ['rand', 'rawls'],
  'cap-27': ['singer', 'descartes'],
  'cap-28': ['comte', 'jonas'],
};

const NOMBRES_POR_FILOSOFO: Record<string, string> = {
  pascal: 'Blaise Pascal',
  russell: 'Bertrand Russell',
  escohotado: 'Antonio Escohotado',
  epicuro: 'Epicuro',
  diogenes: 'Diógenes de Sinope',
  descartes: 'René Descartes',
  sartre: 'Jean-Paul Sartre',
  spinoza: 'Baruch Spinoza',
  boecio: 'Boecio',
  leibniz: 'Gottfried W. Leibniz',
  lyotard: 'Jean-François Lyotard',
  fukuyama: 'Francis Fukuyama',
  marcoAurelio: 'Marco Aurelio',
  nietzsche: 'Friedrich Nietzsche',
  epicteto: 'Epicteto',
  buda: 'Buda (Siddhartha Gautama)',
  heidegger: 'Martin Heidegger',
  thoreau: 'Henry David Thoreau',
  aristoteles: 'Aristóteles',
  fromm: 'Erich Fromm',
  hume: 'David Hume',
  weil: 'Simone Weil',
  gramsci: 'Antonio Gramsci',
  beauvoir: 'Simone de Beauvoir',
  ortega: 'José Ortega y Gasset',
  platon: 'Platón',
  schopenhauer: 'Arthur Schopenhauer',
  proudhon: 'Pierre-Joseph Proudhon',
  locke: 'John Locke',
  wittgenstein: 'Ludwig Wittgenstein',
  marias: 'Julián Marías',
  thomson: 'Judith Jarvis Thomson',
  gorgias: 'Gorgias',
  adorno: 'Theodor W. Adorno',
  rand: 'Ayn Rand',
  rawls: 'John Rawls',
  singer: 'Peter Singer',
  comte: 'Auguste Comte',
  jonas: 'Hans Jonas',
  maquiavelo: 'Nicolás Maquiavelo',
};

const FICHAS_POR_FILOSOFO: Record<string, string> = {
  kant: 'Filósofo alemán (1724–1804) · Ética deontológica',
  mill: 'Filósofo británico (1806–1873) · Utilitarismo',
  thoreau: 'Ensayista estadounidense (1817–1862) · Desobediencia civil',
  hobbes: 'Filósofo inglés (1588–1679) · Contractualismo',
  levinas: 'Filósofo franco-lituano (1906–1995) · Ética de la alteridad',
  arendt: 'Teórica política alemana (1906–1975) · Espacio público',
  socrates: 'Filósofo griego (470–399 a. C.) · Mayéutica',
  trasimaco: 'Sofista griego (s. V a. C.) · Realismo del poder',
  marcel: 'Filósofo francés (1889–1973) · Existencialismo cristiano',
  cioran: 'Ensayista rumano-francés (1911–1995) · Escepticismo aforístico',
  pascal: 'Filósofo y científico francés (1623–1662) · Apuesta y existencia',
  russell: 'Filósofo y lógico británico (1872–1970) · Filosofía analítica',
  escohotado: 'Filósofo y ensayista español (1941–2021) · Historia de las costumbres',
  epicuro: 'Filósofo griego (341–270 a. C.) · Hedonismo prudencial',
  diogenes: 'Filósofo griego (c. 412–323 a. C.) · Cinismo',
  descartes: 'Filósofo francés (1596–1650) · Racionalismo',
  sartre: 'Filósofo francés (1905–1980) · Existencialismo',
  spinoza: 'Filósofo neerlandés (1632–1677) · Panteísmo y ética geométrica',
  boecio: 'Filósofo romano (c. 480–524) · Consolación y providencia',
  leibniz: 'Filósofo y matemático alemán (1646–1716) · Racionalismo',
  lyotard: 'Filósofo francés (1924–1998) · Posmodernidad',
  fukuyama: 'Politólogo estadounidense (n. 1952) · Historia y liberalismo',
  marcoAurelio: 'Emperador y filósofo romano (121–180) · Estoicismo',
  nietzsche: 'Filósofo alemán (1844–1900) · Crítica de la moral',
  epicteto: 'Filósofo grecorromano (c. 55–135) · Estoicismo',
  buda: 'Maestro espiritual indio (s. V–IV a. C.) · Budismo',
  heidegger: 'Filósofo alemán (1889–1976) · Fenomenología y ser',
  aristoteles: 'Filósofo griego (384–322 a. C.) · Ética de la virtud',
  fromm: 'Psicoanalista y filósofo alemán (1900–1980) · Humanismo',
  hume: 'Filósofo escocés (1711–1776) · Empirismo',
  weil: 'Filósofa francesa (1909–1943) · Mística y atención',
  gramsci: 'Teórico marxista italiano (1891–1937) · Hegemonía cultural',
  beauvoir: 'Filósofa francesa (1908–1986) · Existencialismo y feminismo',
  ortega: 'Filósofo español (1883–1955) · Raciovitalismo',
  platon: 'Filósofo griego (427–347 a. C.) · Idealismo',
  schopenhauer: 'Filósofo alemán (1788–1860) · Voluntad y pesimismo',
  proudhon: 'Pensador francés (1809–1865) · Anarquismo mutualista',
  locke: 'Filósofo inglés (1632–1704) · Empirismo y liberalismo',
  wittgenstein: 'Filósofo austríaco-británico (1889–1951) · Lenguaje',
  marias: 'Filósofo español (1914–2005) · Antropología metafísica',
  thomson: 'Filósofa estadounidense (1929–2020) · Ética aplicada',
  gorgias: 'Sofista griego (c. 483–375 a. C.) · Retórica',
  adorno: 'Filósofo alemán (1903–1969) · Teoría crítica',
  rand: 'Filósofa y novelista (1905–1982) · Objetivismo',
  rawls: 'Filósofo político estadounidense (1921–2002) · Justicia como equidad',
  singer: 'Filósofo australiano (n. 1946) · Utilitarismo y bioética',
  comte: 'Filósofo francés (1798–1857) · Positivismo',
  jonas: 'Filósofo alemán (1903–1993) · Ética de la responsabilidad',
  maquiavelo: 'Pensador político florentino (1469–1527) · Realismo político',
};

const ENCUADRE_OVALO_POR_FILOSOFO: Record<string, string> = {
  marcoAurelio: '50% 22%',
};

const VELOCIDAD_OVALO_POR_FILOSOFO: Record<string, number> = {
  marcoAurelio: 0.75,
};

const AVATARES_POR_FILOSOFO: Record<string, string> = Object.fromEntries(
  Array.from(
    new Set([
      ...Object.keys(BASES_FILOSOFOS),
      ...Object.keys(NOMBRES_POR_FILOSOFO),
    ])
  ).map((id) => [id, `/filosofos/${id}.mp4`])
);

const normalizarCapituloId = (capituloId: string): string => {
  const limpio = capituloId.trim().toLowerCase();
  if (/^\d+$/.test(limpio)) return `cap-${limpio}`;
  const match = limpio.match(/^(?:cap(?:itulo)?[-_]?)\s*(\d+)$/);
  return match ? `cap-${match[1]}` : limpio;
};

export function obtenerParejaCapitulo(
  capituloId: string,
  opciones?: OpcionesParejaCapitulo
): {
  left: PerfilAgora;
  right: PerfilAgora;
} {
  const clave = normalizarCapituloId(capituloId);
  const pareja = FILOSOFOS_POR_CAPITULO[clave];

  if (!pareja) {
    console.warn(
      `[ÁGORA] Capítulo "${capituloId}" (normalizado: "${clave}") no encontrado en FILOSOFOS_POR_CAPITULO. Se usa respaldo cap-6.`
    );
  }

  const [leftId, rightId] = pareja ?? ['marcel', 'cioran'];
  const focoDebate = opciones?.retoCapitulo || opciones?.contextoCapitulo;

  const construirPerfil = (id: string, lado: 'izquierda' | 'derecha'): PerfilAgora => {
    const base = obtenerBaseFilosofo(id);
    const objectPosition = ENCUADRE_OVALO_POR_FILOSOFO[id];
    const playbackRate = VELOCIDAD_OVALO_POR_FILOSOFO[id];
    const ficha = FICHAS_POR_FILOSOFO[id];

    return {
      id,
      nombre: base?.nombre ?? NOMBRES_POR_FILOSOFO[id] ?? id,
      avatar: AVATARES_POR_FILOSOFO[id] ?? `/filosofos/${id}.mp4`,
      ...(ficha ? { ficha } : {}),
      ...(objectPosition ? { objectPosition } : {}),
      ...(playbackRate !== undefined ? { playbackRate } : {}),
      ...(focoDebate
        ? {
            matizCapitulo: `En ${clave} (${lado}), enfoca tu intervención desde tu base doctrinal aplicada a: ${focoDebate}`,
          }
        : {}),
    };
  };

  return {
    left: construirPerfil(leftId, 'izquierda'),
    right: construirPerfil(rightId, 'derecha'),
  };
}

export function listarCapitulosSinBase(): Array<{ capitulo: string; faltantes: string[] }> {
  return Object.entries(FILOSOFOS_POR_CAPITULO)
    .map(([capitulo, [leftId, rightId]]) => ({
      capitulo,
      faltantes: [leftId, rightId].filter((id) => !obtenerBaseFilosofo(id)),
    }))
    .filter((item) => item.faltantes.length > 0);
}