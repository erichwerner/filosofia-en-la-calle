import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
  type TouchEvent
} from 'react';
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
  // Opcionales para edición final sincronizada con VistaLecturaAgora
  paradoja1Texto?: string;
  paradoja2Texto?: string;
  onChangeParadoja1?: (valor: string) => void;
  onChangeParadoja2?: (valor: string) => void;
  onConfirmarParadoja?: (numero: 1 | 2, respuesta: string) => void;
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

interface ParadojaSorpresaActiva {
  numero: 1 | 2;
  destinoPagina: number | 'agora';
  paradoja: NotaParadoja;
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
  notasGuardadas,
  onGuardarNota,
  onIrAlAgora,
  paradoja1Texto = '',
  paradoja2Texto = '',
  onChangeParadoja1,
  onChangeParadoja2,
  onConfirmarParadoja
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
  const bloqueoDisparoRef = useRef(false);

  // Overrides locales sin sincronizar props en useEffect
  const [overridesRespuestas, setOverridesRespuestas] = useState<{
    1?: string;
    2?: string;
  }>({});
  const [resueltasLocales, setResueltasLocales] = useState<{ 1: boolean; 2: boolean }>({
    1: false,
    2: false
  });
  const [overlayParadoja, setOverlayParadoja] = useState<ParadojaSorpresaActiva | null>(null);
  const [borradorOverlay, setBorradorOverlay] = useState('');
  const [errorOverlay, setErrorOverlay] = useState('');

  const respuestasLocales = useMemo(
    () => ({
      1: overridesRespuestas[1] ?? paradoja1Texto,
      2: overridesRespuestas[2] ?? paradoja2Texto
    }),
    [overridesRespuestas, paradoja1Texto, paradoja2Texto]
  );

  const notasValidas = useMemo(
    () => notasGuardadas.filter((n) => n && n.trim() !== ''),
    [notasGuardadas]
  );

  const totalPaginas = hojas.length;
  const paginaSegura = totalPaginas > 0 ? Math.min(paginaActual, totalPaginas - 1) : 0;
  const esUltimaPagina = totalPaginas > 0 && paginaSegura >= totalPaginas - 1;

  const p1Lista =
    resueltasLocales[1] || paradoja1Resuelta || Boolean(respuestasLocales[1].trim());
  const p2Lista =
    resueltasLocales[2] || paradoja2Resuelta || Boolean(respuestasLocales[2].trim());

  const paradoja1Def = useMemo<NotaParadoja>(
    () =>
      paradojas[0] ?? {
        id: 'paradoja-1',
        pagina: Math.max(0, Math.min(totalPaginas - 2, Math.floor(totalPaginas * 0.5))),
        titulo: 'Paradoja 1',
        pregunta:
          '¿En qué situación real cumplir esta primera postura al pie de la letra produciría un resultado absurdo o injusto?'
      },
    [paradojas, totalPaginas]
  );

  const paradoja2Def = useMemo<NotaParadoja>(
    () =>
      paradojas[1] ?? {
        id: 'paradoja-2',
        pagina: Math.max(0, Math.min(totalPaginas - 1, Math.floor(totalPaginas * 0.75))),
        titulo: 'Paradoja 2',
        pregunta:
          '¿En qué caso aplicar este criterio sin límites terminaría vulnerando a alguien que no lo merece?'
      },
    [paradojas, totalPaginas]
  );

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

  const ejecutarGiro = (siguiente: number) => {
    if (totalPaginas <= 0) return;
    const clamped = Math.max(0, Math.min(totalPaginas - 1, siguiente));
    if (clamped === paginaSegura || paginaSaliente) return;

    const dir: 'adelante' | 'atras' = clamped > paginaSegura ? 'adelante' : 'atras';
    const duracionMs =
      dir === 'adelante' ? DURACION_GIRO_ADELANTE_MS : DURACION_GIRO_ATRAS_MS;

    setDireccion(dir);
    setCitaAbierta(null);
    if (cuerpoHojaRef.current) cuerpoHojaRef.current.scrollTop = 0;

    if (dir === 'adelante') {
      setPaginaSaliente({ index: paginaSegura, dir, duracionMs });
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

  const abrirOverlayParadoja = (
    numero: 1 | 2,
    destinoPagina: number | 'agora'
  ) => {
    if (overlayParadoja || bloqueoDisparoRef.current) return;
    bloqueoDisparoRef.current = true;
    const paradoja = numero === 1 ? paradoja1Def : paradoja2Def;
    setBorradorOverlay(respuestasLocales[numero]);
    setErrorOverlay('');
    setOverlayParadoja({ numero, destinoPagina, paradoja });
    window.setTimeout(() => {
      bloqueoDisparoRef.current = false;
    }, 250);
  };

  const irA = (siguiente: number) => {
    if (overlayParadoja || paginaSaliente || totalPaginas <= 0) return;
    const clamped = Math.max(0, Math.min(totalPaginas - 1, siguiente));
    if (clamped > paginaSegura) {
      const cruzaP1 =
        !p1Lista &&
        paginaSegura < paradoja1Def.pagina &&
        clamped >= paradoja1Def.pagina;
      if (cruzaP1) {
        abrirOverlayParadoja(1, clamped);
        return;
      }

      const cruzaP2 =
        !p2Lista &&
        paginaSegura < paradoja2Def.pagina &&
        clamped >= paradoja2Def.pagina;
      if (cruzaP2) {
        abrirOverlayParadoja(2, clamped);
        return;
      }
    }
    ejecutarGiro(clamped);
  };

  const manejarAvanceAlAgora = () => {
    if (overlayParadoja) return;
    if (!p1Lista) {
      abrirOverlayParadoja(1, 'agora');
      return;
    }
    if (!p2Lista) {
      abrirOverlayParadoja(2, 'agora');
      return;
    }
    onIrAlAgora();
  };

  const handleConfirmarOverlay = (e: FormEvent) => {
    e.preventDefault();
    if (!overlayParadoja) return;
    const limpio = borradorOverlay.trim();
    if (!limpio) {
      setErrorOverlay('Debes proponer una respuesta antes de continuar.');
      return;
    }

    const num = overlayParadoja.numero;
    const destino = overlayParadoja.destinoPagina;

    setOverridesRespuestas((prev) => ({ ...prev, [num]: limpio }));
    setResueltasLocales((prev) => ({ ...prev, [num]: true }));
    if (num === 1) onChangeParadoja1?.(limpio);
    if (num === 2) onChangeParadoja2?.(limpio);
    onConfirmarParadoja?.(num, limpio);

    const p1ResueltaAhora = num === 1 ? true : p1Lista;
    const p2ResueltaAhora = num === 2 ? true : p2Lista;

    setOverlayParadoja(null);
    setErrorOverlay('');

    if (destino === 'agora') {
      if (!p1ResueltaAhora) {
        abrirOverlayParadoja(1, 'agora');
      } else if (!p2ResueltaAhora) {
        abrirOverlayParadoja(2, 'agora');
      } else {
        onIrAlAgora();
      }
    } else {
      ejecutarGiro(destino);
    }
  };

  const manejarTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (citaAbierta || overlayParadoja || e.touches.length !== 1) return;
    const t = e.touches[0];
    setToqueInicio({ x: t.clientX, y: t.clientY });
  };

  const manejarTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (!toqueInicio || citaAbierta || overlayParadoja || e.changedTouches.length !== 1) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - toqueInicio.x;
    const dy = t.clientY - toqueInicio.y;
    setToqueInicio(null);

    if (Math.abs(dx) < 70 || Math.abs(dx) <= Math.abs(dy) * 1.4) return;
    if (dx < 0 && !esUltimaPagina) irA(paginaSegura + 1);
    if (dx > 0 && paginaSegura > 0) irA(paginaSegura - 1);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (overlayParadoja) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'TEXTAREA' || tag === 'INPUT') return;
      if (e.key === 'ArrowRight') irA(paginaSegura + 1);
      if (e.key === 'ArrowLeft') irA(paginaSegura - 1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const charsHojaActual = largoHoja(hojas[paginaSegura] || []);
  const coincididosEnHoja = new Set<string>();
  const parrafosRenderizados = (hojas[paginaSegura] || []).map((parrafo, idx) => ({
    idx,
    contenido: renderizarParrafoConConceptos(parrafo, idx, coincididosEnHoja)
  }));

  const recursosDeEstaHoja = recursos.filter((r) => {
    if (typeof r.pagina === 'number') {
      return r.pagina === paginaSegura;
    }
    const primeraHoja = hojaDePrimerMatch.get(r.id);
    if (typeof primeraHoja === 'number') {
      return primeraHoja === paginaSegura;
    }
    return totalPaginas > 0 && paginaSegura === totalPaginas - 1;
  });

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
    <div lang="es" className="w-full max-w-5xl mx-auto px-4 md:px-8 py-4 flex flex-col gap-5 bg-transparent">
      <div className="text-center border-b border-stone-200/25 pb-3">
        <span className="text-[11px] font-sans uppercase tracking-[0.2em] text-amber-300 block">
          Cuaderno de lectura
        </span>
        <h2 className="font-display text-xl md:text-2xl text-stone-100">{titulo}</h2>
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
            <div className="max-w-3xl mx-auto w-full space-y-4 opacity-95 bg-transparent flex-1 min-h-0 overflow-hidden">
              {hojas[paginaSaliente.index]?.map((parrafo, idx) => (
                <p
                  key={idx}
                  className="font-serif text-base md:text-lg leading-relaxed text-justify hyphens-auto text-[#14110f] font-normal velo-texto-lectura bg-transparent"
                >
                  {parrafo}
                </p>
              ))}
            </div>
            <footer className="mt-4 pt-3 border-t border-stone-400/35 flex items-center justify-between text-[11px] font-sans uppercase tracking-widest text-stone-700 flex-shrink-0">
              <span>Notas fijadas: {notasValidas.length}</span>
              <span>p. {paginaSaliente.index + 1}</span>
            </footer>
          </div>
        )}

        <article
          key={`${paginaSegura}-${direccion}`}
          style={{
            animation:
              paginaSaliente?.dir === 'adelante'
                ? `entradaHojaSuave ${DURACION_GIRO_ADELANTE_MS}ms ease-out`
                : undefined
          }}
          className="relative rounded-sm hoja-dimension-estandar hoja-blur-lectura hoja-3d-lomo px-4 py-5 md:px-8 md:py-7 flex flex-col justify-between overflow-hidden"
        >
          <div
            ref={cuerpoHojaRef}
            className="max-w-3xl mx-auto w-full space-y-5 bg-transparent h-full overflow-y-auto pr-1"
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

            {esUltimaPagina && (
              <section className="mt-6 pt-5 border-t-2 border-stone-600/40 space-y-4 bg-parchment/85 p-4 rounded-sm">
                <div>
                  <span className="text-[10px] font-sans uppercase tracking-[0.2em] text-crimson font-bold block">
                    Cierre de lectura
                  </span>
                  <h3 className="font-display text-lg text-ink">
                    Revisa o edita tus paradojas antes del Ágora
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="bg-amber-50/90 border border-amber-300/80 rounded-sm p-3 space-y-1.5">
                    <label
                      htmlFor="final-paradoja-1"
                      className="text-xs font-sans font-bold text-ink block"
                    >
                      Paradoja 1
                    </label>
                    <textarea
                      id="final-paradoja-1"
                      rows={3}
                      value={respuestasLocales[1]}
                      onChange={(e) => {
                        const val = e.target.value;
                        setOverridesRespuestas((prev) => ({ ...prev, 1: val }));
                        setResueltasLocales((prev) => ({ ...prev, 1: Boolean(val.trim()) }));
                        onChangeParadoja1?.(val);
                      }}
                      placeholder="Propuesta para Paradoja 1..."
                      className="w-full bg-white border border-stone-300 rounded-sm p-2 text-xs font-serif text-ink focus:outline-none focus:border-crimson"
                    />
                  </div>

                  <div className="bg-amber-50/90 border border-amber-300/80 rounded-sm p-3 space-y-1.5">
                    <label
                      htmlFor="final-paradoja-2"
                      className="text-xs font-sans font-bold text-ink block"
                    >
                      Paradoja 2
                    </label>
                    <textarea
                      id="final-paradoja-2"
                      rows={3}
                      value={respuestasLocales[2]}
                      onChange={(e) => {
                        const val = e.target.value;
                        setOverridesRespuestas((prev) => ({ ...prev, 2: val }));
                        setResueltasLocales((prev) => ({ ...prev, 2: Boolean(val.trim()) }));
                        onChangeParadoja2?.(val);
                      }}
                      placeholder="Propuesta para Paradoja 2..."
                      className="w-full bg-white border border-stone-300 rounded-sm p-2 text-xs font-serif text-ink focus:outline-none focus:border-crimson"
                    />
                  </div>
                </div>
              </section>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-stone-400/35 flex flex-col gap-2.5 flex-shrink-0">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-sans">
              <button
                type="button"
                onClick={() => irA(paginaSegura - 1)}
                disabled={paginaSegura === 0 || Boolean(paginaSaliente)}
                className="px-3.5 py-1.5 rounded-sm border border-stone-700/40 bg-parchment/80 text-ink disabled:opacity-40 hover:border-ink"
              >
                ← Hoja anterior
              </button>

              <span className="px-3 py-1 text-ink font-semibold bg-parchment/75 border border-stone-500/35 rounded-sm">
                Hoja {totalPaginas > 0 ? paginaSegura + 1 : 0} / {totalPaginas}
              </span>

              {!esUltimaPagina ? (
                <button
                  type="button"
                  onClick={() => irA(paginaSegura + 1)}
                  disabled={Boolean(paginaSaliente) || totalPaginas === 0}
                  className="px-4 py-1.5 rounded-sm border border-ink bg-ink text-parchment hover:bg-stone-800 disabled:opacity-50"
                >
                  Dar vuelta →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={manejarAvanceAlAgora}
                  className="px-4 py-1.5 rounded-sm bg-crimson text-white font-semibold hover:bg-ink"
                >
                  Pasar al Ágora →
                </button>
              )}
            </div>

            <footer className="flex items-center justify-between text-[11px] font-sans uppercase tracking-widest text-stone-700">
              <span>Notas fijadas: {notasValidas.length}</span>
              <span>
                {charsHojaActual} car. · p. {totalPaginas > 0 ? paginaSegura + 1 : 0}
              </span>
            </footer>
          </div>
        </article>
      </div>

      {/* Overlay bloqueante sorpresa sobre la hoja */}
      {overlayParadoja && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="overlay-paradoja-titulo"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/75 backdrop-blur-[2px] p-4"
        >
          <form
            onSubmit={handleConfirmarOverlay}
            className="w-full max-w-xl bg-parchment border-2 border-ink rounded-sm shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-stone-300 pb-2">
              <span className="text-[11px] font-sans font-bold uppercase tracking-[0.2em] text-crimson">
                Interrupción crítica · {overlayParadoja.paradoja.titulo}
              </span>
              <span className="text-[11px] font-sans text-stone-500">
                Obligatorio para continuar
              </span>
            </div>

            <h3 id="overlay-paradoja-titulo" className="font-display text-xl text-ink">
              {overlayParadoja.paradoja.titulo}
            </h3>

            <p className="font-serif text-sm text-stone-800 leading-relaxed bg-white/85 border border-stone-300 p-3.5 rounded-sm">
              {overlayParadoja.paradoja.pregunta}
            </p>

            <div className="space-y-1.5">
              <label
                htmlFor="input-overlay-paradoja"
                className="block text-xs font-sans font-semibold text-ink"
              >
                Tu propuesta frente a esta paradoja
              </label>
              <textarea
                id="input-overlay-paradoja"
                rows={4}
                value={borradorOverlay}
                onChange={(e) => {
                  setBorradorOverlay(e.target.value);
                  if (errorOverlay) setErrorOverlay('');
                }}
                placeholder="Escribe tu objeción, distinción o postura antes de avanzar..."
                className="w-full bg-white border border-stone-300 rounded-sm p-3 text-sm font-serif text-ink focus:outline-none focus:border-crimson"
                autoFocus
              />
              {errorOverlay && (
                <p role="alert" className="text-xs font-sans text-crimson">
                  {errorOverlay}
                </p>
              )}
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                className="px-5 py-2 bg-ink text-parchment hover:bg-crimson font-sans text-xs font-bold uppercase tracking-widest rounded-sm transition-colors"
              >
                Registrar y continuar
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}