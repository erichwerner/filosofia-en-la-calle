// src/components/agora/ChatAgora.tsx
import { useState, useEffect, useRef } from 'react';
import type { PhilosopherProfile } from '../../services/geminiService';
import type { PerfilAgora } from '../../filosofos';

export interface DebateMessage {
  id: string;
  leftResponse: string;
  studentIdea: string;
  rightResponse: string;
  leftDeepened?: string;
  rightDeepened?: string;
  leftScore?: number | null;
  rightScore?: number | null;
  leftFocus?: string;
  rightFocus?: string;
}

interface ChatAgoraProps {
  debateTurns: DebateMessage[];
  philosopherLeft: PerfilAgora;
  philosopherRight: PerfilAgora;
  deepeningId: string | null;
  handleProfundizar: (
    turnId: string,
    side: 'left' | 'right',
    textoOriginal: string,
    filosofo: PhilosopherProfile
  ) => void;
  handleEliminarTurno: (turnId: string) => void;
}

/* Componente de Avatar con marco ovalado editorial y soporte MP4 */
function AvatarFilosofo({
  philosopher,
  isSpeaking
}: {
  philosopher: PerfilAgora;
  isSpeaking: boolean;
}) {
  const [mostrarExpresionAlt, setMostrarExpresionAlt] = useState(false);
  const [videoConError, setVideoConError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const esVideoDirecto = philosopher.avatar ? /\.mp4$/i.test(philosopher.avatar) : false;
  const rutaVideo = philosopher.avatar
    ? esVideoDirecto
      ? philosopher.avatar
      : philosopher.avatar.replace(/\.(png|jpg|jpeg|webp)$/i, '.mp4')
    : '';
  const rutaImagen = philosopher.avatar
    ? esVideoDirecto
      ? philosopher.avatar.replace(/\.mp4$/i, '.png')
      : philosopher.avatar
    : '';
  const rutaAlt = rutaImagen ? rutaImagen.replace(/\.(png|jpg|jpeg|webp)$/i, '-alt.$1') : '';

  const videoDisponible = Boolean(rutaVideo) && videoConError !== rutaVideo;
  const velocidad = philosopher.playbackRate ?? 1;
  const encuadre = philosopher.objectPosition ?? '50% 20%';

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !videoDisponible) return;
    el.playbackRate = velocidad;
  }, [rutaVideo, videoDisponible, velocidad]);

  useEffect(() => {
    let tReset: ReturnType<typeof setTimeout> | undefined;
    const tInicio = isSpeaking
      ? setTimeout(() => {
          setMostrarExpresionAlt(true);
          tReset = setTimeout(() => setMostrarExpresionAlt(false), 2200);
        }, 400)
      : undefined;

    const intervalId = setInterval(() => {
      if (Math.random() < 0.4) {
        setMostrarExpresionAlt(true);
        tReset = setTimeout(() => setMostrarExpresionAlt(false), 2000);
      }
    }, 6000);

    return () => {
      if (tInicio) clearTimeout(tInicio);
      clearInterval(intervalId);
      if (tReset) clearTimeout(tReset);
    };
  }, [isSpeaking]);

  if (!philosopher.avatar) {
    const colorBg = philosopher.color ? `${philosopher.color}20` : '#f0ede4';
    const colorText = philosopher.color || '#2b2621';
    return (
      <div
        className="w-20 h-28 lg:w-32 lg:h-40 rounded-full flex items-center justify-center border-2 border-stone-300 shadow-sm font-display text-3xl font-bold flex-shrink-0"
        style={{ backgroundColor: colorBg, color: colorText }}
      >
        {philosopher.nombre.charAt(0)}
      </div>
    );
  }

  return (
    <div
      onMouseEnter={() => setMostrarExpresionAlt(true)}
      onMouseLeave={() => setMostrarExpresionAlt(false)}
      className="relative w-20 h-28 lg:w-32 lg:h-40 rounded-full border-2 border-stone-300 ring-2 ring-stone-100 shadow-md overflow-hidden bg-parchment select-none flex-shrink-0"
    >
      {videoDisponible ? (
        <video
          ref={videoRef}
          key={rutaVideo}
          src={rutaVideo}
          poster={esVideoDirecto ? undefined : rutaImagen}
          autoPlay
          loop
          muted
          playsInline
          onLoadedMetadata={() => {
            if (videoRef.current) {
              videoRef.current.playbackRate = velocidad;
            }
          }}
          onError={() => {
            console.error(`[ÁGORA] Fallo al cargar video: ${rutaVideo}`);
            setVideoConError(rutaVideo);
          }}
          style={{ objectPosition: encuadre }}
          className="absolute inset-0 w-full h-full object-cover scale-110"
        />
      ) : (
        <>
          <img
            src={rutaImagen}
            alt={philosopher.nombre}
            className="absolute inset-0 w-full h-full object-cover object-top"
          />
          <img
            src={rutaAlt}
            alt={`${philosopher.nombre} (expresión)`}
            onError={(e) => {
              (e.target as HTMLElement).style.display = 'none';
            }}
            className={`absolute inset-0 w-full h-full object-cover object-top transition-opacity duration-500 ${
              mostrarExpresionAlt ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          />
        </>
      )}

      {isSpeaking && (
        <span className="absolute bottom-2 right-3 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full animate-pulse" />
      )}
    </div>
  );
}

export default function ChatAgora({
  debateTurns,
  philosopherLeft,
  philosopherRight,
  deepeningId,
  handleProfundizar,
  handleEliminarTurno
}: ChatAgoraProps) {
  const [expandedTurns, setExpandedTurns] = useState<Record<string, boolean>>({});
  const [openDeepening, setOpenDeepening] = useState<Record<string, boolean>>({});

  if (debateTurns.length === 0) return null;

  const toggleTurn = (id: string) => {
    setExpandedTurns((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleOrLoadDeepening = (
    turnId: string,
    side: 'left' | 'right',
    textoBase: string,
    filosofo: PerfilAgora,
    existingText?: string
  ) => {
    const key = `${turnId}-${side}`;
    if (existingText) {
      setOpenDeepening((prev) => ({ ...prev, [key]: !prev[key] }));
      return;
    }
    setOpenDeepening((prev) => ({ ...prev, [key]: true }));
    handleProfundizar(turnId, side, textoBase, filosofo);
  };

  const getEtiquetaFase = (roundNumber: number) => {
    if (roundNumber <= 3) return 'Interpelación';
    if (roundNumber <= 5) return 'Andamiaje formal';
    return 'Evaluación final';
  };

  const getTituloRonda = (roundNumber: number) => {
    if (roundNumber <= 3) return `Ronda ${roundNumber} · Debate`;
    if (roundNumber <= 5) return `Ronda ${roundNumber} · Precisión formal`;
    return 'Evaluación final';
  };

  return (
    <div className="max-w-7xl mx-auto flex flex-col gap-6 animate-fade-in-up pb-12">
      {debateTurns.map((turn, index) => {
        const isLatest = index === debateTurns.length - 1;
        const isLoading = turn.id === 'loading-initial';
        const roundNumber = index + 1;
        const etiquetaFase = getEtiquetaFase(roundNumber);
        const tituloRonda = getTituloRonda(roundNumber);
        const esEvaluacionFinal = roundNumber >= 6;

        const isExpanded =
          expandedTurns[turn.id] !== undefined ? expandedTurns[turn.id] : isLatest;

        const leftKey = `${turn.id}-left`;
        const rightKey = `${turn.id}-right`;
        const isLeftDeepOpen = Boolean(turn.leftDeepened) && openDeepening[leftKey] !== false;
        const isRightDeepOpen = Boolean(turn.rightDeepened) && openDeepening[rightKey] !== false;

        if (!isExpanded) {
          return (
            <div key={turn.id} className="relative w-full">
              <button
                type="button"
                onClick={() => toggleTurn(turn.id)}
                className="w-full bg-stone-100 border border-stone-300 hover:border-stone-400 p-4 rounded-sm flex items-center justify-between transition-colors shadow-sm"
              >
                <div className="flex items-center gap-4 overflow-hidden">
                  <span
                    className={`px-3 py-1 text-[10px] uppercase tracking-widest font-bold rounded-sm flex-shrink-0 ${
                      esEvaluacionFinal
                        ? 'bg-emerald-700 text-white'
                        : roundNumber >= 4
                          ? 'bg-amber-600 text-white'
                          : 'bg-stone-300 text-stone-700'
                    }`}
                  >
                    {tituloRonda}
                  </span>
                  <span className="font-serif text-[13px] italic text-stone-600 truncate text-left">
                    "{turn.studentIdea}"
                  </span>
                </div>
                <svg
                  className="w-5 h-5 text-stone-400 flex-shrink-0 ml-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>
            </div>
          );
        }

        return (
          <div key={turn.id} className="relative group/turn my-4 lg:my-8">
            {/* Indicador de Ronda y Botones Superiores */}
            <div
              className={`absolute left-1/2 -translate-x-1/2 -top-6 px-4 py-1 text-[10px] font-sans font-bold tracking-widest uppercase border rounded-sm z-10 flex items-center gap-3 shadow-sm ${
                esEvaluacionFinal
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                  : roundNumber >= 4
                    ? 'bg-amber-50 text-amber-800 border-amber-300'
                    : 'bg-parchment text-stone-500 border-stone-200'
              }`}
            >
              {tituloRonda}

              {/* Botón contraer */}
              <button
                type="button"
                onClick={() => toggleTurn(turn.id)}
                className="text-stone-400 hover:text-ink transition-colors"
                title="Minimizar ronda"
              >
                <svg
                  className="w-3.5 h-3.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 15l7-7 7 7"
                  />
                </svg>
              </button>

              {/* Botón de eliminar turno */}
              {isLatest && !isLoading && roundNumber > 1 && (
                <button
                  type="button"
                  onClick={() => handleEliminarTurno(turn.id)}
                  className="text-stone-400 hover:text-crimson transition-colors flex items-center justify-center ml-2 border-l border-stone-300 pl-3"
                  title="Eliminar este turno y volver a intentarlo"
                >
                  <svg
                    className="w-3.5 h-3.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                    />
                  </svg>
                </button>
              )}
            </div>

            <div className="flex flex-col lg:flex-row gap-4 lg:gap-8 items-stretch relative mt-6">
              {/* CONECTOR VERTICAL CENTRAL */}
              <div className="hidden lg:block absolute left-1/2 top-0 bottom-0 w-px bg-stone-300/50 -translate-x-1/2 z-0" />

              {/* POSTURA FILÓSOFO IZQUIERDA */}
              <div
                className={`flex-1 flex flex-col z-10 ${
                  isLoading ? 'opacity-50 animate-pulse' : 'animate-slide-in-left'
                }`}
              >
                <div className="bg-white border border-stone-200 shadow-md rounded-sm p-5 lg:p-6 relative h-full group flex flex-col">
                  <div className="flex items-center gap-3 mb-4">
                    <AvatarFilosofo
                      philosopher={philosopherLeft}
                      isSpeaking={isLatest && !isLoading}
                    />
                    <div>
                      <h4 className="font-display font-medium text-base lg:text-lg text-ink leading-none">
                        {philosopherLeft.nombre}
                      </h4>
                      {philosopherLeft.ficha ? (
                        <p className="font-serif italic text-[11px] text-stone-500 mt-1 leading-snug">
                          {philosopherLeft.ficha}
                        </p>
                      ) : (
                        <p className="text-[9px] uppercase tracking-widest font-sans text-stone-400 mt-1">
                          {etiquetaFase}
                        </p>
                      )}
                    </div>

                    {/* Score Izquierda */}
                    {turn.leftScore !== undefined && turn.leftScore !== null && !isLoading && (
                      <div
                        className="ml-auto flex items-center justify-center w-8 h-8 rounded-full border-2 bg-stone-50"
                        style={{ borderColor: philosopherLeft.color || '#9e1b32' }}
                      >
                        <span
                          className="font-sans font-bold text-[10px]"
                          style={{ color: philosopherLeft.color || '#9e1b32' }}
                        >
                          {turn.leftScore}%
                        </span>
                      </div>
                    )}
                  </div>

                  {turn.leftFocus && roundNumber >= 4 && !isLoading && (
                    <div
                      className={`mb-3 inline-block px-2.5 py-1 rounded-sm text-[10px] font-sans font-bold uppercase tracking-wider border w-fit ${
                        esEvaluacionFinal
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      {esEvaluacionFinal ? 'Veredicto final' : `Foco: ${turn.leftFocus}`}
                    </div>
                  )}

                  <div className="font-serif text-ink leading-relaxed whitespace-pre-wrap text-[13px] lg:text-sm text-justify pl-0 lg:pl-3 border-l-0 lg:border-l-2 border-transparent group-hover:border-stone-200 transition-colors">
                    {turn.leftResponse}
                  </div>

                  {!isLoading && !turn.leftResponse.includes('⚠️ Filtro') && (
                    <div className="mt-4 flex flex-col items-start gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          toggleOrLoadDeepening(
                            turn.id,
                            'left',
                            turn.leftResponse,
                            philosopherLeft,
                            turn.leftDeepened
                          )
                        }
                        disabled={deepeningId === leftKey}
                        className="text-[9px] uppercase tracking-widest font-sans font-bold text-stone-500 hover:text-ink transition-colors underline decoration-stone-300 underline-offset-4 disabled:opacity-40 flex items-center gap-1.5"
                      >
                        {deepeningId === leftKey ? (
                          <>
                            <span className="animate-spin inline-block w-3 h-3 border-2 border-current border-t-transparent rounded-full" />
                            Profundizando...
                          </>
                        ) : turn.leftDeepened ? (
                          isLeftDeepOpen
                            ? 'Contraer profundización'
                            : 'Desplegar profundización'
                        ) : (
                          'Profundizar argumento'
                        )}
                      </button>

                      {isLeftDeepOpen && turn.leftDeepened && (
                        <div className="w-full bg-amber-50/70 border border-amber-200/80 rounded-sm p-3.5 text-[12.5px] font-serif text-stone-700 leading-relaxed whitespace-pre-wrap">
                          <span className="block text-[9px] font-sans font-bold uppercase tracking-widest text-amber-900/80 mb-1">
                            Nota de profundización
                          </span>
                          {turn.leftDeepened}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* POSTURA ESTUDIANTE (CENTRO) */}
              <div
                className={`w-full lg:w-[36%] flex-shrink-0 z-20 flex flex-col justify-center mt-4 mb-4 lg:mt-0 lg:mb-0 ${
                  isLatest && !isLoading ? 'animate-scale-in' : ''
                }`}
              >
                <div
                  className={`bg-ink text-parchment shadow-xl rounded-sm p-5 lg:p-6 relative transform ${
                    isLatest ? 'lg:scale-105 shadow-2xl' : 'scale-100 opacity-90'
                  } transition-all duration-500`}
                >
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-crimson px-2.5 py-0.5 rounded-sm">
                    <span className="text-[8px] uppercase tracking-[0.2em] font-sans font-bold text-white whitespace-nowrap">
                      Tu Argumento
                    </span>
                  </div>
                  <div className="font-serif text-[13px] lg:text-sm leading-relaxed whitespace-pre-wrap text-center mt-1 italic font-light">
                    "{turn.studentIdea}"
                  </div>
                </div>
              </div>

              {/* POSTURA FILÓSOFO DERECHA */}
              <div
                className={`flex-1 flex flex-col z-10 ${
                  isLoading ? 'opacity-50 animate-pulse' : 'animate-slide-in-right'
                }`}
              >
                <div className="bg-white border border-stone-200 shadow-md rounded-sm p-5 lg:p-6 relative h-full group flex flex-col">
                  <div className="flex flex-row-reverse items-center gap-3 mb-4">
                    <AvatarFilosofo
                      philosopher={philosopherRight}
                      isSpeaking={isLatest && !isLoading}
                    />
                    <div className="text-right">
                      <h4 className="font-display font-medium text-base lg:text-lg text-ink leading-none">
                        {philosopherRight.nombre}
                      </h4>
                      {philosopherRight.ficha ? (
                        <p className="font-serif italic text-[11px] text-stone-500 mt-1 leading-snug">
                          {philosopherRight.ficha}
                        </p>
                      ) : (
                        <p className="text-[9px] uppercase tracking-widest font-sans text-stone-400 mt-1">
                          {etiquetaFase}
                        </p>
                      )}
                    </div>

                    {/* Score Derecha */}
                    {turn.rightScore !== undefined && turn.rightScore !== null && !isLoading && (
                      <div
                        className="mr-auto flex items-center justify-center w-8 h-8 rounded-full border-2 bg-stone-50"
                        style={{ borderColor: philosopherRight.color || '#9e1b32' }}
                      >
                        <span
                          className="font-sans font-bold text-[10px]"
                          style={{ color: philosopherRight.color || '#9e1b32' }}
                        >
                          {turn.rightScore}%
                        </span>
                      </div>
                    )}
                  </div>

                  {turn.rightFocus && roundNumber >= 4 && !isLoading && (
                    <div className="flex justify-end mb-3">
                      <div
                        className={`inline-block px-2.5 py-1 rounded-sm text-[10px] font-sans font-bold uppercase tracking-wider border ${
                          esEvaluacionFinal
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {esEvaluacionFinal ? 'Veredicto final' : `Foco: ${turn.rightFocus}`}
                      </div>
                    </div>
                  )}

                  <div className="font-serif text-ink leading-relaxed whitespace-pre-wrap text-[13px] lg:text-sm text-justify pr-0 lg:pr-3 border-r-0 lg:border-r-2 border-transparent group-hover:border-stone-200 transition-colors">
                    {turn.rightResponse}
                  </div>

                  {!isLoading && !turn.rightResponse.includes('⚠️ Filtro') && (
                    <div className="mt-4 flex flex-col items-end gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          toggleOrLoadDeepening(
                            turn.id,
                            'right',
                            turn.rightResponse,
                            philosopherRight,
                            turn.rightDeepened
                          )
                        }
                        disabled={deepeningId === rightKey}
                        className="text-[9px] uppercase tracking-widest font-sans font-bold text-stone-500 hover:text-ink transition-colors underline decoration-stone-300 underline-offset-4 disabled:opacity-40 flex items-center gap-1.5"
                      >
                        {deepeningId === rightKey ? (
                          <>
                            <span className="animate-spin inline-block w-3 h-3 border-2 border-current border-t-transparent rounded-full" />
                            Profundizando...
                          </>
                        ) : turn.rightDeepened ? (
                          isRightDeepOpen
                            ? 'Contraer profundización'
                            : 'Desplegar profundización'
                        ) : (
                          'Profundizar argumento'
                        )}
                      </button>

                      {isRightDeepOpen && turn.rightDeepened && (
                        <div className="w-full bg-amber-50/70 border border-amber-200/80 rounded-sm p-3.5 text-[12.5px] font-serif text-stone-700 leading-relaxed whitespace-pre-wrap text-left">
                          <span className="block text-[9px] font-sans font-bold uppercase tracking-widest text-amber-900/80 mb-1">
                            Nota de profundización
                          </span>
                          {turn.rightDeepened}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
