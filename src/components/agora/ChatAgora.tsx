import { useState } from 'react';
import type { PhilosopherProfile } from '../../services/geminiService';

export interface DebateMessage {
  id: string;
  leftResponse: string;
  studentIdea: string;
  rightResponse: string;
  leftScore?: number | null;
  rightScore?: number | null;
}

interface ChatAgoraProps {
  debateTurns: DebateMessage[];
  philosopherLeft: PhilosopherProfile;
  philosopherRight: PhilosopherProfile;
  deepeningId: string | null;
  handleProfundizar: (turnId: string, side: 'left' | 'right', textoOriginal: string, filosofo: PhilosopherProfile) => void;
  handleEliminarTurno: (turnId: string) => void;
}

export default function ChatAgora({ debateTurns, philosopherLeft, philosopherRight, deepeningId, handleProfundizar, handleEliminarTurno }: ChatAgoraProps) {
  const [expandedTurns, setExpandedTurns] = useState<Record<string, boolean>>({});

  if (debateTurns.length === 0) return null;

  const toggleTurn = (id: string) => {
    setExpandedTurns(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="max-w-7xl mx-auto flex flex-col gap-6 animate-fade-in-up pb-12">
      {debateTurns.map((turn, index) => {
        const isLatest = index === debateTurns.length - 1;
        const isLoading = turn.id === 'loading-initial';
        const roundNumber = index + 1;
        
        // El turno está expandido si es el último (por defecto) o si el usuario lo abrió explícitamente.
        const isExpanded = expandedTurns[turn.id] !== undefined ? expandedTurns[turn.id] : isLatest;

        if (!isExpanded) {
          return (
            <div key={turn.id} className="relative w-full">
              <button 
                onClick={() => toggleTurn(turn.id)} 
                className="w-full bg-stone-100 border border-stone-300 hover:border-stone-400 p-4 rounded-sm flex items-center justify-between transition-colors shadow-sm"
              >
                <div className="flex items-center gap-4 overflow-hidden">
                  <span className="bg-stone-300 text-stone-700 px-3 py-1 text-[10px] uppercase tracking-widest font-bold rounded-sm flex-shrink-0">
                    Ronda {roundNumber}
                  </span>
                  <span className="font-serif text-[13px] italic text-stone-600 truncate text-left">
                    "{turn.studentIdea}"
                  </span>
                </div>
                <svg className="w-5 h-5 text-stone-400 flex-shrink-0 ml-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>
          );
        }

        return (
          <div key={turn.id} className="relative group/turn my-4 lg:my-8">
            {/* Indicador de Ronda y Botones Superiores */}
            <div className="absolute left-1/2 -translate-x-1/2 -top-6 bg-parchment px-4 py-1 text-[10px] font-sans font-bold tracking-widest uppercase text-stone-400 border border-stone-200 rounded-sm z-10 flex items-center gap-3 shadow-sm">
              Ronda {roundNumber}
              
              {/* Botón contraer */}
              <button onClick={() => toggleTurn(turn.id)} className="text-stone-300 hover:text-ink transition-colors" title="Minimizar ronda">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" /></svg>
              </button>

              {/* Botón de eliminar turno: Solo en el último turno y si no es carga */}
              {isLatest && !isLoading && roundNumber > 1 && (
                <button
                  onClick={() => handleEliminarTurno(turn.id)}
                  className="text-stone-300 hover:text-crimson transition-colors flex items-center justify-center ml-2 border-l border-stone-200 pl-3"
                  title="Eliminar este turno y volver a intentarlo"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              )}
            </div>

            <div className="flex flex-col lg:flex-row gap-4 lg:gap-8 items-stretch relative mt-6">
              {/* CONECTOR VERTICAL CENTRAL */}
              <div className="hidden lg:block absolute left-1/2 top-0 bottom-0 w-px bg-stone-300/50 -translate-x-1/2 z-0" />

              {/* POSTURA FILÓSOFO IZQUIERDA (KANT) */}
              <div className={`flex-1 flex flex-col z-10 ${isLoading ? 'opacity-50 animate-pulse' : 'animate-slide-in-left'}`}>
                <div className="bg-white border border-stone-200 shadow-md rounded-sm p-5 lg:p-6 relative h-full group">
                  <div className="flex items-center gap-3 mb-4">
                    {philosopherLeft.avatar ? (
                      <img src={philosopherLeft.avatar} alt={philosopherLeft.nombre} className="w-10 h-10 lg:w-12 lg:h-12 rounded-full object-cover border-2 border-stone-100 shadow-sm" />
                    ) : (
                      <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-full bg-stone-200 flex items-center justify-center border-2 border-stone-100 shadow-sm" style={{ backgroundColor: philosopherLeft.color ? `${philosopherLeft.color}20` : undefined }}>
                        <span className="text-lg lg:text-xl font-serif text-ink" style={{ color: philosopherLeft.color }}>{philosopherLeft.nombre.charAt(0)}</span>
                      </div>
                    )}
                    <div>
                      <h4 className="font-display font-medium text-base lg:text-lg text-ink leading-none">{philosopherLeft.nombre}</h4>
                      <p className="text-[9px] uppercase tracking-widest font-sans text-stone-400 mt-1">Interpelación</p>
                    </div>
                    {/* Score Izquierda */}
                    {turn.leftScore !== undefined && turn.leftScore !== null && !isLoading && (
                      <div className="ml-auto flex items-center justify-center w-8 h-8 rounded-full border-2 bg-stone-50" style={{ borderColor: philosopherLeft.color }}>
                        <span className="font-sans font-bold text-[10px]" style={{ color: philosopherLeft.color }}>{turn.leftScore}%</span>
                      </div>
                    )}
                  </div>
                  <div className="font-serif text-ink leading-relaxed whitespace-pre-wrap text-[13px] lg:text-sm text-justify pl-0 lg:pl-3 border-l-0 lg:border-l-2 border-transparent group-hover:border-stone-200 transition-colors">
                    {turn.leftResponse}
                  </div>
                  {!isLoading && !turn.leftResponse.includes("[Versión Profunda]") && !turn.leftResponse.includes("⚠️ Filtro") && (
                    <button 
                      onClick={() => handleProfundizar(turn.id, 'left', turn.leftResponse, philosopherLeft)}
                      disabled={deepeningId !== null}
                      className="mt-4 text-[9px] uppercase tracking-widest font-sans font-bold text-stone-400 hover:text-ink transition-colors underline decoration-stone-300 underline-offset-4 disabled:opacity-30 flex items-center gap-1"
                    >
                      {deepeningId === `${turn.id}-left` ? <><span className="animate-spin inline-block w-3 h-3 border-2 border-current border-t-transparent rounded-full mr-1"/> Profundizando...</> : "Profundizar Argumento"}
                    </button>
                  )}
                </div>
              </div>

              {/* POSTURA ESTUDIANTE (CENTRO) */}
              <div className={`w-full lg:w-[40%] flex-shrink-0 z-20 flex flex-col justify-center mt-4 mb-4 lg:mt-0 lg:mb-0 ${isLatest && !isLoading ? 'animate-scale-in' : ''}`}>
                <div className={`bg-ink text-parchment shadow-xl rounded-sm p-5 lg:p-6 relative transform ${isLatest ? 'lg:scale-105 shadow-2xl' : 'scale-100 opacity-90'} transition-all duration-500`}>
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-crimson px-2 py-0.5 rounded-sm">
                    <span className="text-[8px] uppercase tracking-[0.2em] font-sans font-bold text-white">Tu Argumento</span>
                  </div>
                  <div className="font-serif text-[13px] lg:text-sm leading-relaxed whitespace-pre-wrap text-center mt-1 italic font-light">
                    "{turn.studentIdea}"
                  </div>
                </div>
              </div>

              {/* POSTURA FILÓSOFO DERECHA (MILL) */}
              <div className={`flex-1 flex flex-col z-10 ${isLoading ? 'opacity-50 animate-pulse' : 'animate-slide-in-right'}`}>
                <div className="bg-white border border-stone-200 shadow-md rounded-sm p-5 lg:p-6 relative h-full group">
                  <div className="flex flex-row-reverse items-center gap-3 mb-4">
                    {philosopherRight.avatar ? (
                      <img src={philosopherRight.avatar} alt={philosopherRight.nombre} className="w-10 h-10 lg:w-12 lg:h-12 rounded-full object-cover border-2 border-stone-100 shadow-sm" />
                    ) : (
                      <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-full bg-stone-200 flex items-center justify-center border-2 border-stone-100 shadow-sm" style={{ backgroundColor: philosopherRight.color ? `${philosopherRight.color}20` : undefined }}>
                        <span className="text-lg lg:text-xl font-serif text-ink" style={{ color: philosopherRight.color }}>{philosopherRight.nombre.charAt(0)}</span>
                      </div>
                    )}
                    <div className="text-right">
                      <h4 className="font-display font-medium text-base lg:text-lg text-ink leading-none">{philosopherRight.nombre}</h4>
                      <p className="text-[9px] uppercase tracking-widest font-sans text-stone-400 mt-1">Interpelación</p>
                    </div>
                    {/* Score Derecha */}
                    {turn.rightScore !== undefined && turn.rightScore !== null && !isLoading && (
                      <div className="mr-auto flex items-center justify-center w-8 h-8 rounded-full border-2 bg-stone-50" style={{ borderColor: philosopherRight.color }}>
                        <span className="font-sans font-bold text-[10px]" style={{ color: philosopherRight.color }}>{turn.rightScore}%</span>
                      </div>
                    )}
                  </div>
                  <div className="font-serif text-ink leading-relaxed whitespace-pre-wrap text-[13px] lg:text-sm text-justify pr-0 lg:pr-3 border-r-0 lg:border-r-2 border-transparent group-hover:border-stone-200 transition-colors">
                    {turn.rightResponse}
                  </div>
                  {!isLoading && !turn.rightResponse.includes("[Versión Profunda]") && !turn.rightResponse.includes("⚠️ Filtro") && (
                    <div className="flex justify-end">
                      <button 
                        onClick={() => handleProfundizar(turn.id, 'right', turn.rightResponse, philosopherRight)}
                        disabled={deepeningId !== null}
                        className="mt-4 text-[9px] uppercase tracking-widest font-sans font-bold text-stone-400 hover:text-ink transition-colors underline decoration-stone-300 underline-offset-4 disabled:opacity-30 flex items-center gap-1 text-right"
                      >
                        {deepeningId === `${turn.id}-right` ? <><span className="animate-spin inline-block w-3 h-3 border-2 border-current border-t-transparent rounded-full mr-1"/> Profundizando...</> : "Profundizar Argumento"}
                      </button>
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