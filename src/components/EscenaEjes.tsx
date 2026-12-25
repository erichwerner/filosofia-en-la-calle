import { useMemo, useRef, useState } from 'react';
import { useAppStore } from '../store';
import { CHAPTER_NODES } from '../data/chapters';

type EjeId = 'vinculos' | 'poder' | 'sentido' | 'verdad';

interface ZonaEje {
  id: EjeId;
  idea: string;
  label: string;
  sello: string;
  left: string;
  top: string;
  ids: string[];
}

const VIDEO_SRC = '/imagenes/escena_urbana.mp4';
const VELOCIDAD_MINIMA = 0.5;

const ZONAS: ZonaEje[] = [
  {
    id: 'poder',
    idea: 'Poder',
    label: 'Poder, Calle y Obediencia',
    sello: 'Fuego cruzado',
    left: '24%',
    top: '58%',
    ids: ['cap-2', 'cap-12', 'cap-19', 'cap-20', 'cap-22', 'cap-24', 'cap-26']
  },
  {
    id: 'vinculos',
    idea: 'Vínculo',
    label: 'Vínculos, Cuidado y Promesas',
    sello: 'Dilema íntimo',
    left: '52%',
    top: '56%',
    ids: ['cap-1', 'cap-3', 'cap-4', 'cap-5', 'cap-13', 'cap-21', 'cap-23']
  },
  {
    id: 'sentido',
    idea: 'Sentido',
    label: 'Sentido, Tiempo y Finitud',
    sello: 'Abismo',
    left: '70%',
    top: '76%',
    ids: ['cap-6', 'cap-7', 'cap-8', 'cap-10', 'cap-11', 'cap-14', 'cap-15']
  },
  {
    id: 'verdad',
    idea: 'Verdad',
    label: 'Verdad, Pantalla y Máscaras',
    sello: 'Espejo roto · Muro',
    left: '84%',
    top: '57%',
    ids: ['cap-9', 'cap-16', 'cap-17', 'cap-18', 'cap-25', 'cap-27', 'cap-28']
  }
];

function tituloCorto(titulo: string) {
  return titulo.replace(/^Capítulo\s+\d+:\s*/i, '');
}

export default function EscenaEjes() {
  const setSelectedChapterId = useAppStore((s) => s.setSelectedChapterId);
  const setStage = useAppStore((s) => s.setStage);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [zonaActiva, setZonaActiva] = useState<EjeId | null>(null);
  const [verTodas, setVerTodas] = useState(false);
  const [errorVideo, setErrorVideo] = useState(false);

  const aplicarVelocidadMinima = (el: HTMLVideoElement | null) => {
    if (!el) return;
    try {
      el.playbackRate = 0.25;
      if (el.playbackRate < 0.25 || Number.isNaN(el.playbackRate)) {
        el.playbackRate = VELOCIDAD_MINIMA;
      }
    } catch {
      el.playbackRate = VELOCIDAD_MINIMA;
    }
  };

  const zonaActual = useMemo(
    () => ZONAS.find((z) => z.id === zonaActiva) ?? null,
    [zonaActiva]
  );

  const capitulosVisibles = useMemo(() => {
    if (verTodas) return CHAPTER_NODES;
    if (!zonaActual) return [];
    return CHAPTER_NODES.filter((c) => zonaActual.ids.includes(c.id));
  }, [verTodas, zonaActual]);

  const panelAbierto = Boolean(zonaActual || verTodas);

  const elegirCapitulo = (id: string) => {
    setSelectedChapterId(id);
    setStage('reflexionar');
  };

  const cerrarPanel = () => {
    setZonaActiva(null);
    setVerTodas(false);
  };

  return (
    <section className="relative w-full h-screen overflow-hidden bg-stone-950 text-parchment">
      {/* Video de fondo a pantalla completa */}
      {errorVideo ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-stone-900 text-stone-300 gap-2 p-6 text-center">
          <p className="font-display text-lg text-white">
            No se pudo cargar escena_urbana.mp4
          </p>
          <p className="text-xs font-sans text-stone-400">
            Verifica que exista en public/imagenes/escena_urbana.mp4 y recarga.
          </p>
          <button
            type="button"
            onClick={() => setErrorVideo(false)}
            className="mt-2 px-3 py-1.5 text-xs font-sans uppercase tracking-wider rounded-sm border border-stone-600 text-sky-300 hover:border-sky-300"
          >
            Reintentar
          </button>
        </div>
      ) : (
        <video
          ref={videoRef}
          src={VIDEO_SRC}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          onLoadedMetadata={() => aplicarVelocidadMinima(videoRef.current)}
          onPlay={() => aplicarVelocidadMinima(videoRef.current)}
          onError={() => setErrorVideo(true)}
          className="absolute inset-0 w-full h-full object-cover"
        />
      )}

      {/* Velo sutil para mejorar contraste */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-stone-950/55 via-transparent to-stone-950/35" />

      {/* Título flotante superior izquierdo */}
      {!panelAbierto && (
        <header className="pointer-events-none absolute top-5 left-5 md:top-6 md:left-8 z-10 max-w-md drop-shadow">
          <span className="text-[11px] font-sans uppercase tracking-[0.2em] text-sky-300/90 block">
            Filosofía en la calle · Mapa sensible
          </span>
          <h1 className="font-display text-2xl md:text-3xl text-white">
            Explora la escena y toca una zona
          </h1>
        </header>
      )}

      {/* Zonas sensibles invisibles en reposo (solo la idea al revelar) */}
      {ZONAS.map((zona) => {
        const activa = zonaActiva === zona.id;
        return (
          <button
            key={zona.id}
            type="button"
            disabled={panelAbierto && !activa}
            onClick={() => {
              setVerTodas(false);
              setZonaActiva(zona.id);
            }}
            style={{ left: zona.left, top: zona.top }}
            className={`-translate-x-1/2 -translate-y-1/2 absolute z-10 group w-36 h-36 sm:w-48 sm:h-48 md:w-56 md:h-56 rounded-full flex items-center justify-center focus:outline-none ${
              panelAbierto && !activa ? 'pointer-events-none opacity-25' : ''
            }`}
            aria-label={zona.idea}
          >
            <span
              aria-hidden="true"
              style={{
                background: activa
                  ? 'radial-gradient(circle, rgba(2,132,199,0.28) 0%, rgba(56,189,248,0.12) 52%, rgba(0,0,0,0) 74%)'
                  : 'radial-gradient(circle, rgba(186,230,253,0.20) 0%, rgba(2,132,199,0.08) 52%, rgba(0,0,0,0) 74%)'
              }}
              className={`absolute inset-0 rounded-full blur-[3px] transition-all duration-500 ${
                activa
                  ? 'opacity-100 scale-100 ring-1 ring-sky-200/35'
                  : 'opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 group-focus-visible:opacity-100 group-focus-visible:scale-100'
              }`}
            />

            <span
              className={`relative z-10 px-3.5 py-1.5 rounded-sm text-center transition-all duration-300 backdrop-blur-[1px] border ${
                activa
                  ? 'opacity-100 translate-y-0 bg-sky-950/40 text-sky-100 border-sky-300/55 drop-shadow'
                  : 'opacity-0 translate-y-1.5 bg-slate-950/35 text-sky-100 border-sky-300/30 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 drop-shadow'
              }`}
            >
              <span className="block text-xs sm:text-sm font-sans uppercase tracking-[0.18em] leading-tight">
                {zona.idea}
              </span>
            </span>
          </button>
        );
      })}

      {/* Preguntas transparentes sobre la mitad superior de la pantalla */}
      {panelAbierto && (
        <div className="absolute top-14 inset-x-4 md:top-16 md:inset-x-8 z-20 max-h-[48vh] bg-sky-950/20 backdrop-blur-[2px] border border-sky-300/35 rounded-sm p-3.5 md:p-4 flex flex-col gap-2.5 shadow-xl">
          <div className="flex items-center justify-between gap-2 border-b border-sky-300/25 pb-2 shrink-0">
            <span className="text-xs font-sans uppercase tracking-widest text-sky-200 drop-shadow">
              {verTodas
                ? 'Todas las preguntas (28)'
                : `${zonaActual?.label} · ${zonaActual?.sello}`}
            </span>
            <button
              type="button"
              onClick={cerrarPanel}
              className="text-xs font-sans uppercase tracking-wider text-sky-100 hover:text-white px-2 py-0.5 rounded-sm bg-slate-950/30 border border-sky-300/35 hover:border-sky-200"
            >
              Cerrar ✕
            </button>
          </div>

          <div className="overflow-y-auto pr-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {capitulosVisibles.map((cap) => (
              <button
                key={cap.id}
                type="button"
                onClick={() => elegirCapitulo(cap.id)}
                className="text-left p-2.5 rounded-sm border transition-all bg-slate-950/25 border-sky-300/30 text-white hover:border-sky-200 hover:bg-sky-950/45 drop-shadow"
              >
                <div className="text-[10px] font-sans uppercase tracking-widest text-sky-200/90">
                  {cap.id.replace('cap-', '').padStart(2, '0')}
                </div>
                <div className="font-display text-xs md:text-sm text-white mt-0.5 leading-snug">
                  {tituloCorto(cap.title)}
                </div>
                <p className="font-serif italic text-[11px] text-sky-50/90 line-clamp-2 mt-1">
                  “{cap.challenge}”
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Pestaña transparente en esquina inferior derecha */}
      <button
        type="button"
        onClick={() => {
          setZonaActiva(null);
          setVerTodas((v) => !v);
        }}
        className="absolute bottom-4 right-4 md:bottom-6 md:right-6 z-20 px-3.5 py-2 text-xs font-sans uppercase tracking-wider rounded-sm border border-sky-300/45 bg-slate-950/35 text-sky-100 hover:bg-sky-950/55 hover:text-white backdrop-blur-[2px] shadow-md transition-colors drop-shadow"
      >
        {verTodas ? 'Cerrar matriz' : 'Ver todas las preguntas'}
      </button>
    </section>
  );
}