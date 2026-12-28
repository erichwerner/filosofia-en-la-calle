import { useEffect, useMemo, useRef, useState, type ReactNode, type TouchEvent } from 'react';
import {
  largoHoja,
  MAX_CARACTERES_HOJA,
  OBJETIVO_CARACTERES_HOJA,
  partirEnHojasMinimas
} from '../utils/paginacionLectura';

export interface RecursoSubrayado {
  id: string;
  termino: string;
  resumen: string;
  pagina?: number; // 0-based, opcional si quieres anclar la cita a una hoja
  media?:
    | { tipo: 'youtube'; videoId: string; titulo: string }
    | { tipo: 'imagen'; src: string; caption: string };
}

export interface NotaParadoja {
  id: string;
  pagina: number; // 0-based
  titulo: string;
  pregunta: string;
}

interface LibroLecturaProps {
  titulo: string;
  parrafos: string[];
  recursos?: RecursoSubrayado[];
  paradojas?: NotaParadoja[];
  paradoja1Resuelta?: boolean;
  paradoja2Resuelta?: boolean;
  onAbrirParadoja?: (numero: 1 | 2) => void;
  notasGuardadas: string[];
  onGuardarNota: (nota: string) => void;
  onIrAlAgora: () => void;
}

const DURACION_GIRO_ADELANTE_MS = 1350;
const DURACION_GIRO_ATRAS_MS = 950;

interface EstadoHojaSaliente {
  index: number;
  dir: 'adelante' | 'atras';
  duracionMs: number;
}

interface RecursoPreparado {
  recurso: RecursoSubrayado;
  patron: string;
  baseNorm: string;
}

function normalizarTexto(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function limpiarTerminoBase(termino: string): string {
  return termino
    .replace(/\(.*?\)/g, '')
    .split(':')[0]
    .replace(/\s+/g, ' ')
    .trim();
}

function construirPatronFlexible(termino: string): string {
  const base = limpiarTerminoBase(termino);
  const palabras = base.split(/\s+/).filter(Boolean);
  if (palabras.length === 0) return '';

  const escapadas = palabras.map((palabra, i) => {
    const clean = palabra.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const esUltima = i === palabras.length - 1;
    if (esUltima && clean.length >= 5) {
      return `${clean}[a-záéíóúñ]*`;
    }
    return clean;
  });

  return escapadas.join('\\s+');
}

function resolverRecursoDesdeLista(
  fragmento: string,
  recursosPreparados: RecursoPreparado[]
): RecursoSubrayado | undefined {
  const fragNorm = normalizarTexto(fragmento);
  const directa = recursosPreparados.find((item) => item.baseNorm === fragNorm);
  if (directa) return directa.recurso;

  return recursosPreparados.find(
    (item) =>
      fragNorm.startsWith(item.baseNorm.slice(0, Math.max(5, item.baseNorm.length - 2))) ||
      item.baseNorm.startsWith(fragNorm.slice(0, Math.max(5, fragNorm.length - 2)))
  )?.recurso;
}

function safeImageSrc(src: string): string {
  if (/%[0-9A-Fa-f]{2}/.test(src)) return src;
  return encodeURI(src);
}

export default function LibroLectura({
  titulo,
  parrafos,
  recursos = [],
  paradojas = [],
  paradoja1Resuelta = false,
  paradoja2Resuelta = false,
  onAbrirParadoja,
  notasGuardadas,
  onGuardarNota,
  onIrAlAgora
}: LibroLecturaProps) {
  const hojas = useMemo(
    () => partirEnHojasMinimas(parrafos, OBJETIVO_CARACTERES_HOJA, MAX_CARACTERES_HOJA),
    [parrafos]
  );
  const [paginaActual, setPaginaActual] = useState(0);
  const [direccion, setDireccion] = useState<'adelante' | 'atras'>('adelante');
  const [paginaSaliente, setPaginaSaliente] = useState<EstadoHojaSaliente | null>(null);
  const [citaAbierta, setCitaAbierta] = useState<{
    clave: string;
    recurso: RecursoSubrayado;
  } | null>(null);
  const [imagenesRotas, setImagenesRotas] = useState<Record<string, boolean>>({});
  const [toqueInicio, setToqueInicio] = useState<{ x: number; y: number } | null>(null);
  const cuerpoHojaRef = useRef<HTMLDivElement | null>(null);

  const totalPaginas = hojas.length;
  const esUltimaPagina = paginaActual >= totalPaginas - 1;

  const recursosPreparados = useMemo<RecursoPreparado[]>(() => {
    return [...recursos]
      .filter((r) => r.termino.trim().length > 0)
      .map((r) => ({
        recurso: r,
        patron: construirPatronFlexible(r.termino),
        baseNorm: normalizarTexto(limpiarTerminoBase(r.termino))
      }))
      .filter((item) => item.patron.length > 0)
      .sort((a, b) => b.baseNorm.length - a.baseNorm.length);
  }, [recursos]);

  const regexConceptos = useMemo(() => {
    if (recursosPreparados.length === 0) return null;
    const union = recursosPreparados.map((item) => item.patron).join('|');
    return new RegExp(`(?<![\\p{L}\\p{N}])(${union})(?![\\p{L}\\p{N}])`, 'giu');
  }, [recursosPreparados]);

  const hojaDePrimerMatch = useMemo(() => {
    const mapa = new Map<string, number>();
    if (!regexConceptos) return mapa;

    hojas.forEach((hoja, idxHoja) => {
      const textoHoja = hoja.join('\n\n');
      for (const match of textoHoja.matchAll(regexConceptos)) {
        const recurso = resolverRecursoDesdeLista(match[0], recursosPreparados);
        if (recurso && !mapa.has(recurso.id)) {
          mapa.set(recurso.id, idxHoja);
        }
      }
    });
    return mapa;
  }, [hojas, regexConceptos, recursosPreparados]);

  const renderizarParrafoConConceptos = (
    parrafo: string,
    parrafoIdx: number,
    coincididosEnHoja: Set<string>
  ): ReactNode => {
    if (!regexConceptos) return parrafo;

    const matches = Array.from(parrafo.matchAll(regexConceptos));
    if (matches.length === 0) return parrafo;

    const nodos: ReactNode[] = [];
    let cursor = 0;

    matches.forEach((match, mIdx) => {
      const textoMatch = match[0];
      const inicio = match.index ?? 0;

      if (inicio > cursor) {
        nodos.push(<span key={`t-${parrafoIdx}-${mIdx}`}>{parrafo.slice(cursor, inicio)}</span>);
      }

      const recurso = resolverRecursoDesdeLista(textoMatch, recursosPreparados);
      if (!recurso) {
        nodos.push(<span key={`u-${parrafoIdx}-${mIdx}`}>{textoMatch}</span>);
      } else {
        coincididosEnHoja.add(recurso.id);
        const clave = `p-${parrafoIdx}-m-${mIdx}-i-${inicio}-r-${recurso.id}`;
        const estaAbierto = citaAbierta?.clave === clave;

        nodos.push(
          <button
            key={clave}
            type="button"
            onClick={() => setCitaAbierta(estaAbierto ? null : { clave, recurso })}
            aria-expanded={estaAbierto}
            className={`inline font-serif underline decoration-amber-800/85 decoration-2 underline-offset-4 rounded-xs px-0.5 transition-colors cursor-pointer ${
              estaAbierto
                ? 'bg-amber-200/90 text-crimson font-semibold'
                : 'hover:bg-amber-100/80 hover:text-crimson'
            }`}
          >
            {textoMatch}
          </button>
        );
      }

      cursor = inicio + textoMatch.length;
    });

    if (cursor < parrafo.length) {
      nodos.push(<span key={`end-${parrafoIdx}`}>{parrafo.slice(cursor)}</span>);
    }

    return nodos;
  };

  const irA = (siguiente: number) => {
    const clamped = Math.max(0, Math.min(totalPaginas - 1, siguiente));
    if (clamped === paginaActual || paginaSaliente) return;

    const dir: 'adelante' | 'atras' = clamped > paginaActual ? 'adelante' : 'atras';
    const duracionMs =
      dir === 'adelante' ? DURACION_GIRO_ADELANTE_MS : DURACION_GIRO_ATRAS_MS;

    setDireccion(dir);
    setCitaAbierta(null);
    if (cuerpoHojaRef.current) cuerpoHojaRef.current.scrollTop = 0;

    if (dir === 'adelante') {
      setPaginaSaliente({ index: paginaActual, dir, duracionMs });
      setPaginaActual(clamped);
      window.setTimeout(() => {
        setPaginaSaliente(null);
      }, duracionMs);
    } else {
      setPaginaSaliente({ index: clamped, dir, duracionMs });
      window.setTimeout(() => {
        setPaginaActual(clamped);
      }, Math.round(duracionMs * 0.55));
      window.setTimeout(() => {
        setPaginaSaliente(null);
      }, duracionMs);
    }
  };

  const manejarTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (citaAbierta || e.touches.length !== 1) return;
    const t = e.touches[0];
    setToqueInicio({ x: t.clientX, y: t.clientY });
  };

  const manejarTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (!toqueInicio || citaAbierta || e.changedTouches.length !== 1) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - toqueInicio.x;
    const dy = t.clientY - toqueInicio.y;
    setToqueInicio(null);

    if (Math.abs(dx) < 70 || Math.abs(dx) <= Math.abs(dy) * 1.4) return;
    if (dx < 0 && !esUltimaPagina) irA(paginaActual + 1);
    if (dx > 0 && paginaActual > 0) irA(paginaActual - 1);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'TEXTAREA' || tag === 'INPUT') return;
      if (e.key === 'ArrowRight') irA(paginaActual + 1);
      if (e.key === 'ArrowLeft') irA(paginaActual - 1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const charsHojaActual = largoHoja(hojas[paginaActual] || []);
  const paradojasEnHoja = paradojas.filter((p) => p.pagina === paginaActual);
  const hayParadojaEnHoja = paradojasEnHoja.length > 0;

  const coincididosEnHoja = new Set<string>();
  const parrafosRenderizados = (hojas[paginaActual] || []).map((parrafo, idx) => ({
    idx,
    contenido: renderizarParrafoConConceptos(parrafo, idx, coincididosEnHoja)
  }));

  const recursosDeEstaHoja = recursos.filter((r) => {
    if (typeof r.pagina === 'number') {
      return r.pagina === paginaActual;
    }
    const primeraHoja = hojaDePrimerMatch.get(r.id);
    if (typeof primeraHoja === 'number') {
      return primeraHoja === paginaActual;
    }
    return paginaActual === totalPaginas - 1;
  });

  const notasValidas = notasGuardadas.filter((n) => n && n.trim() !== '');

  const renderFichaCita = (recurso: RecursoSubrayado) => {
    const imgSrc = recurso.media?.tipo === 'imagen' ? safeImageSrc(recurso.media.src) : '';
    const imgRota = Boolean(imagenesRotas[recurso.id]);

    return (
      <div
        role="region"
        aria-label={`Cita de ${recurso.termino}`}
        className="fixed inset-x-3 bottom-3 z-40 sheet-cita-movil md:static md:max-h-80 md:overflow-y-auto rounded-sm border border-stone-300/90 bg-parchment/95 backdrop-blur-md text-ink p-4 space-y-3 shadow-2xl md:shadow-xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[10px] font-sans uppercase tracking-[0.2em] text-crimson block">
              Glosario y cita
            </span>
            <h3 className="font-display text-sm md:text-base text-ink">{recurso.termino}</h3>
            <p className="text-xs md:text-sm font-serif text-stone-700 mt-1 text-justify hyphens-auto">
              {recurso.resumen}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCitaAbierta(null)}
            className="text-stone-500 hover:text-ink text-xs px-1.5 py-0.5"
            aria-label="Cerrar cita"
          >
            ✕
          </button>
        </div>

        {recurso.media?.tipo === 'imagen' && (
          <figure className="space-y-2">
            <div className="w-full rounded-sm border border-stone-300/80 bg-stone-950/90 p-2 flex items-center justify-center min-h-[120px]">
              {!imgRota ? (
                <img
                  src={imgSrc}
                  alt={recurso.media.caption}
                  onError={() =>
                    setImagenesRotas((prev) => ({ ...prev, [recurso.id]: true }))
                  }
                  className="w-full max-h-56 md:max-h-64 object-contain rounded-sm"
                />
              ) : (
                <p className="text-xs font-sans text-amber-200/90 text-center px-3 py-6">
                  No se pudo cargar la imagen: <code className="break-all">{recurso.media.src}</code>
                </p>
              )}
            </div>
            <figcaption className="text-[11px] text-stone-600 italic leading-snug">
              {recurso.media.caption}
            </figcaption>
          </figure>
        )}

        {recurso.media?.tipo === 'youtube' && (
          <div className="aspect-video max-w-lg w-full overflow-hidden rounded-sm border border-stone-300/70">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${recurso.media.videoId}`}
              title={recurso.media.titulo}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        )}

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={() => onGuardarNota(`[${recurso.termino}] ${recurso.resumen}`)}
            className="px-3 py-1.5 text-[11px] font-sans uppercase tracking-wider rounded-sm border border-stone-400/80 bg-parchment hover:border-ink text-ink"
          >
            Guardar cita en cuaderno
          </button>
        </div>
      </div>
    );
  };

  return (
    <div lang="es" className="w-full max-w-6xl mx-auto px-4 md:px-8 py-4 flex flex-col gap-5 bg-transparent">
      <div className="grid grid-cols-1 lg:grid-cols-[110px_minmax(0,1fr)] items-end gap-4 lg:gap-6 border-b border-stone-200/25 pb-3">
        <div className="lg:col-start-2 text-center">
          <span className="text-[11px] font-sans uppercase tracking-[0.2em] text-amber-300 block">
            Cuaderno de lectura
          </span>
          <h2 className="font-display text-xl md:text-2xl text-stone-100">{titulo}</h2>
        </div>
      </div>

      <div
        onTouchStart={manejarTouchStart}
        onTouchEnd={manejarTouchEnd}
        className="relative libro-perspectiva bg-transparent"
      >
        {paginaSaliente && (
          <div
            aria-hidden="true"
            style={{ animationDuration: `${paginaSaliente.duracionMs}ms` }}
            className={`pointer-events-none absolute inset-0 z-20 rounded-sm hoja-dimension-estandar hoja-blur-lectura hoja-3d-lomo px-4 py-5 md:px-8 md:py-7 flex flex-col justify-between overflow-hidden ${
              paginaSaliente.dir === 'adelante'
                ? 'hoja-girando-adelante'
                : 'hoja-girando-atras'
            }`}
          >
            <div className="grid grid-cols-1 lg:grid-cols-[110px_minmax(0,1fr)] gap-4 lg:gap-6 items-start bg-transparent flex-1 min-h-0 overflow-hidden">
              <div className="hidden lg:flex flex-col gap-2 text-[10px] font-sans uppercase tracking-widest text-stone-700/80">
                <span>Paradoja 1</span>
                <span>Paradoja 2</span>
              </div>
              <div className="max-w-3xl space-y-4 opacity-95 bg-transparent">
                {hojas[paginaSaliente.index]?.map((parrafo, idx) => (
                  <p
                    key={idx}
                    className="font-serif text-base md:text-lg leading-relaxed text-justify hyphens-auto text-[#14110f] font-normal velo-texto-lectura bg-transparent"
                  >
                    {parrafo}
                  </p>
                ))}
              </div>
            </div>
            <footer className="mt-4 pt-3 border-t border-stone-400/35 flex items-center justify-between text-[11px] font-sans uppercase tracking-widest text-stone-700 flex-shrink-0">
              <span>Notas fijadas: {notasValidas.length}</span>
              <span>p. {paginaSaliente.index + 1}</span>
            </footer>
          </div>
        )}

        <article
          key={`${paginaActual}-${direccion}`}
          style={{
            animation:
              paginaSaliente?.dir === 'adelante'
                ? `entradaHojaSuave ${DURACION_GIRO_ADELANTE_MS}ms ease-out`
                : undefined
          }}
          className="relative rounded-sm hoja-dimension-estandar hoja-blur-lectura hoja-3d-lomo px-4 py-5 md:px-8 md:py-7 flex flex-col justify-between overflow-hidden"
        >
          <div className="grid grid-cols-1 lg:grid-cols-[110px_minmax(0,1fr)] gap-4 lg:gap-6 items-start bg-transparent flex-1 min-h-0">
            {onAbrirParadoja && (
              <nav
                aria-label="Paradojas del capítulo"
                className="flex flex-row overflow-x-auto lg:flex-col gap-2 lg:sticky lg:top-0 self-start pb-1 lg:pb-0 flex-shrink-0"
              >
                <button
                  type="button"
                  onClick={() => onAbrirParadoja(1)}
                  className={`shrink-0 px-2.5 py-2 text-[10px] font-sans uppercase tracking-wider rounded-sm border transition-colors text-left ${
                    paradoja1Resuelta
                      ? 'border-emerald-700/70 bg-emerald-950/75 text-emerald-100'
                      : 'border-amber-900/40 bg-stone-950/65 text-amber-100 hover:bg-stone-900/85'
                  }`}
                >
                  {paradoja1Resuelta ? '✓ Paradoja 1' : 'Paradoja 1'}
                </button>
                <button
                  type="button"
                  onClick={() => onAbrirParadoja(2)}
                  className={`shrink-0 px-2.5 py-2 text-[10px] font-sans uppercase tracking-wider rounded-sm border transition-colors text-left ${
                    paradoja2Resuelta
                      ? 'border-emerald-700/70 bg-emerald-950/75 text-emerald-100'
                      : 'border-amber-900/40 bg-stone-950/65 text-amber-100 hover:bg-stone-900/85'
                  }`}
                >
                  {paradoja2Resuelta ? '✓ Paradoja 2' : 'Paradoja 2'}
                </button>
              </nav>
            )}

            <div
              ref={cuerpoHojaRef}
              className="max-w-3xl space-y-5 bg-transparent h-full overflow-y-auto pr-1"
            >
              {parrafosRenderizados.map(({ idx, contenido }) => {
                const claveParrafo = `p-${idx}-`;
                const desplegableAqui = citaAbierta?.clave.startsWith(claveParrafo);

                return (
                  <div key={idx} className="space-y-2.5 bg-transparent">
                    <p className="font-serif text-base md:text-lg leading-relaxed text-justify hyphens-auto text-[#14110f] font-normal velo-texto-lectura bg-transparent">
                      {contenido}
                    </p>

                    {desplegableAqui && citaAbierta && renderFichaCita(citaAbierta.recurso)}
                  </div>
                );
              })}

              {recursosDeEstaHoja.length > 0 && (
                <div className="pt-3 border-t border-stone-500/30 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-sans uppercase tracking-[0.18em] text-stone-800 font-semibold">
                      Notas de esta hoja:
                    </span>
                    {recursosDeEstaHoja.map((recurso) => {
                      const clave = `extra-${recurso.id}`;
                      const activa = citaAbierta?.clave === clave;
                      return (
                        <button
                          key={recurso.id}
                          type="button"
                          onClick={() => setCitaAbierta(activa ? null : { clave, recurso })}
                          className={`px-2.5 py-1 text-xs font-serif rounded-sm border transition-colors ${
                            activa
                              ? 'border-crimson bg-parchment text-crimson font-semibold'
                              : 'border-stone-700/35 bg-parchment/75 text-[#14110f] hover:border-ink'
                          }`}
                        >
                          {recurso.termino}
                        </button>
                      );
                    })}
                  </div>

                  {citaAbierta?.clave.startsWith('extra-') &&
                    renderFichaCita(citaAbierta.recurso)}
                </div>
              )}

              {notasValidas.length > 0 && (
                <div className="pt-3 border-t border-stone-500/25 space-y-1.5">
                  <span className="text-[10px] font-sans uppercase tracking-[0.18em] text-stone-800 font-semibold block">
                    Notas fijadas ({notasValidas.length}):
                  </span>
                  <ul className="space-y-1 text-xs font-serif text-stone-800">
                    {notasValidas.map((nota, i) => (
                      <li
                        key={`${i}-${nota.slice(0, 24)}`}
                        className="bg-parchment/70 px-2.5 py-1.5 rounded-sm border border-stone-600/20"
                      >
                        {nota}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-stone-400/35 flex flex-col gap-2.5 flex-shrink-0">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-sans">
              <button
                type="button"
                onClick={() => irA(paginaActual - 1)}
                disabled={paginaActual === 0 || Boolean(paginaSaliente)}
                className="px-3.5 py-1.5 rounded-sm border border-stone-700/40 bg-parchment/80 text-ink disabled:opacity-40 hover:border-ink"
              >
                ← Hoja anterior
              </button>

              <span className="px-3 py-1 text-ink font-semibold bg-parchment/75 border border-stone-500/35 rounded-sm">
                Hoja {paginaActual + 1} / {totalPaginas}
              </span>

              {!esUltimaPagina ? (
                <button
                  type="button"
                  onClick={() => irA(paginaActual + 1)}
                  disabled={Boolean(paginaSaliente)}
                  className="px-4 py-1.5 rounded-sm border border-ink bg-ink text-parchment hover:bg-stone-800 disabled:opacity-50"
                >
                  Dar vuelta →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onIrAlAgora}
                  className="px-4 py-1.5 rounded-sm bg-crimson text-white font-semibold hover:bg-ink"
                >
                  Pasar al Ágora →
                </button>
              )}
            </div>

            <footer className="flex items-center justify-between text-[11px] font-sans uppercase tracking-widest text-stone-700">
              <span>
                {hayParadojaEnHoja
                  ? `${paradojasEnHoja.map((p) => p.titulo).join(' · ')} · `
                  : ''}
                Notas fijadas: {notasValidas.length}
              </span>
              <span>
                {charsHojaActual} car. · p. {paginaActual + 1}
              </span>
            </footer>
          </div>
        </article>
      </div>
    </div>
  );
}