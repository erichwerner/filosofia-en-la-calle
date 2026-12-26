import { useEffect, useMemo, useState } from 'react';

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
  const [citaAbiertaId, setCitaAbiertaId] = useState<string | null>(null);

  const totalPaginas = hojas.length;
  const esUltimaPagina = paginaActual >= totalPaginas - 1;

  const citasDeHoja = useMemo(() => {
    if (recursos.length === 0) return [];
    const textoHoja = (hojas[paginaActual] || []).join(' ').toLowerCase();
    const coincidencias = recursos.filter((r) => textoHoja.includes(r.termino.toLowerCase()));
    return coincidencias.length > 0 ? coincidencias.slice(0, 5) : recursos.slice(0, 5);
  }, [recursos, hojas, paginaActual]);

  const citaActiva = useMemo(
    () => citasDeHoja.find((c) => c.id === citaAbiertaId) ?? null,
    [citasDeHoja, citaAbiertaId]
  );

  const irA = (siguiente: number) => {
    const clamped = Math.max(0, Math.min(totalPaginas - 1, siguiente));
    if (clamped === paginaActual || paginaSaliente) return;

    const dir: 'adelante' | 'atras' = clamped > paginaActual ? 'adelante' : 'atras';
    const duracionMs =
      dir === 'adelante' ? DURACION_GIRO_ADELANTE_MS : DURACION_GIRO_ATRAS_MS;

    setDireccion(dir);
    setCitaAbiertaId(null);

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

  return (
    <div lang="es" className="w-full max-w-6xl mx-auto px-4 md:px-8 py-4 flex flex-col gap-5 bg-transparent">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200/25 pb-3">
        <div>
          <span className="text-[11px] font-sans uppercase tracking-[0.2em] text-amber-300 block">
            Cuaderno de lectura
          </span>
          <h2 className="font-display text-xl md:text-2xl text-stone-100">{titulo}</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-sans">
          <button
            type="button"
            onClick={() => irA(paginaActual - 1)}
            disabled={paginaActual === 0 || Boolean(paginaSaliente)}
            className="px-3 py-1.5 rounded-sm border border-stone-200/45 bg-stone-950/55 text-stone-100 disabled:opacity-40 hover:border-stone-100"
          >
            ← Hoja anterior
          </button>
          <span className="px-2.5 py-1 text-stone-100 font-semibold bg-stone-950/45 rounded-sm">
            Hoja {paginaActual + 1} / {totalPaginas}
          </span>
          {!esUltimaPagina ? (
            <button
              type="button"
              onClick={() => irA(paginaActual + 1)}
              disabled={Boolean(paginaSaliente)}
              className="px-3 py-1.5 rounded-sm border border-stone-200/60 bg-stone-950/75 text-stone-100 hover:bg-stone-900 disabled:opacity-50"
            >
              Dar vuelta →
            </button>
          ) : (
            <button
              type="button"
              onClick={onIrAlAgora}
              className="px-3.5 py-1.5 rounded-sm bg-crimson text-white font-semibold hover:bg-ink"
            >
              Pasar al Ágora →
            </button>
          )}
        </div>
      </div>

      <div className="relative libro-perspectiva bg-transparent">
        {paginaSaliente && (
          <div
            aria-hidden="true"
            style={{ animationDuration: `${paginaSaliente.duracionMs}ms` }}
            className={`pointer-events-none absolute inset-0 z-20 rounded-sm bg-transparent hoja-3d-lomo px-2 py-4 md:px-6 md:py-6 flex flex-col justify-between ${
              paginaSaliente.dir === 'adelante'
                ? 'hoja-girando-adelante'
                : 'hoja-girando-atras'
            }`}
          >
            <div className="max-w-xl space-y-4 opacity-95 bg-transparent">
              {hojas[paginaSaliente.index]?.map((parrafo, idx) => (
                <p
                  key={idx}
                  className="font-serif text-base md:text-lg leading-relaxed text-justify hyphens-auto text-ink velo-texto-lectura bg-transparent"
                >
                  {parrafo}
                </p>
              ))}
            </div>
            <footer className="mt-6 pt-3 border-t border-stone-200/35 flex items-center justify-between text-[11px] font-sans uppercase tracking-widest text-stone-100">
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
          className="relative rounded-sm bg-transparent hoja-3d-lomo px-2 py-4 md:px-6 md:py-6 min-h-[380px] flex flex-col justify-between"
        >
          <div className="max-w-xl space-y-4 bg-transparent">
            {hojas[paginaActual].map((parrafo, idx) => (
              <p
                key={idx}
                className="font-serif text-base md:text-lg leading-relaxed text-justify hyphens-auto text-ink velo-texto-lectura bg-transparent"
              >
                {parrafo}
              </p>
            ))}
          </div>

          {citasDeHoja.length > 0 && (
            <div className="mt-8 pt-4 border-t border-stone-200/35 space-y-3 max-w-2xl bg-transparent">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-sans uppercase tracking-widest text-stone-100 mr-1">
                  Citas y glosario:
                </span>
                {citasDeHoja.map((cita) => {
                  const activa = cita.id === citaAbiertaId;
                  return (
                    <button
                      key={cita.id}
                      type="button"
                      onClick={() => setCitaAbiertaId(activa ? null : cita.id)}
                      className={`px-2.5 py-1 text-xs font-serif rounded-sm border transition-colors ${
                        activa
                          ? 'border-crimson bg-parchment/90 text-crimson font-medium'
                          : 'border-stone-200/50 bg-stone-950/55 text-stone-100 hover:bg-stone-900/75'
                      }`}
                    >
                      {cita.termino}
                    </button>
                  );
                })}
              </div>

              {citaActiva && (
                <div className="rounded-sm border border-stone-300/70 bg-parchment/85 backdrop-blur-sm p-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-sm text-ink">{citaActiva.termino}</h3>
                      <p className="text-xs md:text-sm font-serif text-stone-700 mt-1 text-justify hyphens-auto">
                        {citaActiva.resumen}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCitaAbiertaId(null)}
                      className="text-stone-500 hover:text-ink text-xs"
                      aria-label="Cerrar cita"
                    >
                      ✕
                    </button>
                  </div>

                  {citaActiva.media?.tipo === 'imagen' && (
                    <figure className="flex flex-col sm:flex-row gap-3 items-start">
                      <img
                        src={encodeURI(citaActiva.media.src)}
                        alt={citaActiva.media.caption}
                        className="w-full sm:w-36 h-24 object-cover rounded-sm border border-stone-300/70"
                      />
                      <figcaption className="text-[11px] text-stone-600 italic">
                        {citaActiva.media.caption}
                      </figcaption>
                    </figure>
                  )}

                  {citaActiva.media?.tipo === 'youtube' && (
                    <div className="aspect-video max-w-md w-full overflow-hidden rounded-sm border border-stone-300/70">
                      <iframe
                        src={`https://www.youtube-nocookie.com/embed/${citaActiva.media.videoId}`}
                        title={citaActiva.media.titulo}
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        onGuardarNota(`[${citaActiva.termino}] ${citaActiva.resumen}`)
                      }
                      className="px-3 py-1.5 text-[11px] font-sans uppercase tracking-wider rounded-sm border border-stone-400/70 bg-parchment/80 hover:border-ink text-ink"
                    >
                      Guardar cita en cuaderno
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          <footer className="mt-6 pt-3 border-t border-stone-200/35 flex items-center justify-between text-[11px] font-sans uppercase tracking-widest text-stone-100">
            <span>
              {hayParadojaEnHoja ? 'Asalto en esta hoja · ' : ''}
              Notas fijadas: {notasGuardadas.length}
            </span>
            <span>
              {charsHojaActual} car. · p. {paginaActual + 1}
            </span>
          </footer>
        </article>
      </div>
    </div>
  );
}