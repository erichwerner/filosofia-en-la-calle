import { useEffect, useMemo, useState, type ReactNode, type TouchEvent } from 'react';

export interface RecursoSubrayado {
  id: string;
  termino: string;
  resumen: string;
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

const OBJETIVO_CARACTERES_HOJA = 1800;
const MAX_CARACTERES_HOJA = 2200;
const DURACION_GIRO_ADELANTE_MS = 1350;
const DURACION_GIRO_ATRAS_MS = 950;

interface EstadoHojaSaliente {
  index: number;
  dir: 'adelante' | 'atras';
  duracionMs: number;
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

function safeImageSrc(src: string): string {
  if (/%[0-9A-Fa-f]{2}/.test(src)) return src;
  return encodeURI(src);
}

function largoHoja(hoja: string[]): number {
  return hoja.join('\n\n').trim().length;
}

function partirEnHojasMinimas(
  parrafos: string[],
  objetivoChars = OBJETIVO_CARACTERES_HOJA,
  maxChars = MAX_CARACTERES_HOJA
): string[][] {
  const limpios = parrafos.map((p) => p.replace(/\s+/g, ' ').trim()).filter(Boolean);
  if (limpios.length === 0) return [[]];

  const hojas: string[][] = [];
  let hojaActual: string[] = [];
  let charsActuales = 0;

  for (const parrafo of limpios) {
    const extra = hojaActual.length > 0 ? parrafo.length + 2 : parrafo.length;

    if (hojaActual.length > 0 && charsActuales + extra > maxChars) {
      hojas.push(hojaActual);
      hojaActual = [parrafo];
      charsActuales = parrafo.length;
    } else {
      hojaActual.push(parrafo);
      charsActuales += extra;

      if (charsActuales >= objetivoChars && parrafo.length < maxChars) {
        hojas.push(hojaActual);
        hojaActual = [];
        charsActuales = 0;
      }
    }
  }

  if (hojaActual.length > 0) {
    hojas.push(hojaActual);
  }

  if (hojas.length >= 2) {
    const ultima = hojas[hojas.length - 1];
    const penultima = hojas[hojas.length - 2];
    const totalCombinado = largoHoja(penultima) + largoHoja(ultima) + 2;

    if (totalCombinado <= maxChars + 250) {
      hojas[hojas.length - 2] = [...penultima, ...ultima];
      hojas.pop();
    } else if (penultima.length > 1 && largoHoja(ultima) < objetivoChars * 0.35) {
      const movido = penultima.pop();
      if (movido) {
        ultima.unshift(movido);
      }
    }
  }

  return hojas;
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

  const totalPaginas = hojas.length;
  const esUltimaPagina = paginaActual >= totalPaginas - 1;

  const recursosPreparados = useMemo(() => {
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

  const resolverRecurso = (fragmento: string): RecursoSubrayado | undefined => {
    const fragNorm = normalizarTexto(fragmento);
    const directa = recursosPreparados.find((item) => item.baseNorm === fragNorm);
    if (directa) return directa.recurso;

    return recursosPreparados.find(
      (item) =>
        fragNorm.startsWith(item.baseNorm.slice(0, Math.max(5, item.baseNorm.length - 2))) ||
        item.baseNorm.startsWith(fragNorm.slice(0, Math.max(5, fragNorm.length - 2)))
    )?.recurso;
  };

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

      const recurso = resolverRecurso(textoMatch);
      if (!recurso) {
        nodos.push(<span key={`u-${parrafoIdx}-${mIdx}`}>{textoMatch}</span>);
      } else {
        coincididosEnHoja.add(recurso.id);
        const clave = `p-${parrafoIdx}-r-${recurso.id}`;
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
  const hayParadojaEnHoja = paradojas.some((p) => p.pagina === paginaActual);
  const coincididosEnHoja = new Set<string>();

  const parrafosRenderizados = (hojas[paginaActual] || []).map((parrafo, idx) => ({
    idx,
    contenido: renderizarParrafoConConceptos(parrafo, idx, coincididosEnHoja)
  }));

  const recursosSinSubrayar = recursos.filter((r) => !coincididosEnHoja.has(r.id));

  const renderFichaCita = (recurso: RecursoSubrayado) => {
    const imgSrc = recurso.media?.tipo === 'imagen' ? safeImageSrc(recurso.media.src) : '';
    const imgRota = Boolean(imagenesRotas[recurso.id]);

    return (
      <div
        role="region"
        aria-label={`Cita de ${recurso.termino}`}
        className="fixed inset-x-3 bottom-3 z-40 sheet-cita-movil md:static md:max-h-none md:overflow-visible rounded-sm border border-stone-300/90 bg-parchment/95 backdrop-blur-md text-ink p-4 space-y-3 shadow-2xl md:shadow-xl"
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
                  className="w-full max-h-56 md:max-h-72 object-contain rounded-sm"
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
            className={`pointer-events-none absolute inset-0 z-20 rounded-sm hoja-blur-lectura hoja-3d-lomo px-4 py-5 md:px-8 md:py-7 flex flex-col justify-between ${
              paginaSaliente.dir === 'adelante'
                ? 'hoja-girando-adelante'
                : 'hoja-girando-atras'
            }`}
          >
            <div className="grid grid-cols-1 lg:grid-cols-[110px_minmax(0,1fr)] gap-4 lg:gap-6 items-start bg-transparent">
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
            <footer className="mt-6 pt-3 border-t border-stone-400/35 flex items-center justify-between text-[11px] font-sans uppercase tracking-widest text-stone-700">
              <span>Notas fijadas: {notasGuardadas.length}</span>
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
          className="relative rounded-sm hoja-blur-lectura hoja-3d-lomo px-4 py-5 md:px-8 md:py-7 min-h-[380px] flex flex-col justify-between"
        >
          <div className="grid grid-cols-1 lg:grid-cols-[110px_minmax(0,1fr)] gap-4 lg:gap-6 items-start bg-transparent">
            {onAbrirParadoja && (
              <nav
                aria-label="Paradojas del capítulo"
                className="flex flex-row overflow-x-auto lg:flex-col gap-2 lg:sticky lg:top-4 self-start pb-1 lg:pb-0"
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

            <div className="max-w-3xl space-y-5 bg-transparent">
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

              {recursosSinSubrayar.length > 0 && (
                <div className="pt-3 border-t border-stone-500/30 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-sans uppercase tracking-[0.18em] text-stone-800 font-semibold">
                      Otras citas del capítulo:
                    </span>
                    {recursosSinSubrayar.map((recurso) => {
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
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-stone-400/35 flex flex-col gap-3">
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
                {hayParadojaEnHoja ? 'Paradoja en esta hoja · ' : ''}
                Notas fijadas: {notasGuardadas.length}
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