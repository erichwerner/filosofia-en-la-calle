import React, { useState } from 'react';
import { useAppStore } from '../store';
import {
  evaluarRespuestaPreconceptual,
  type EvaluacionPreconceptual
} from '../services/retroalimentacionPreconceptual';
import { guardarBorradorEnNube, obtenerBorradorDeNube } from '../services/dbService';

interface ReflexionPreviaProps {
  capitulo: {
    id: string;
    title: string;
    challenge: string;
  };
}

export default function ReflexionPrevia({ capitulo }: ReflexionPreviaProps) {
  const chapterReflection = useAppStore((state) => state.chapterReflection);
  const setChapterReflection = useAppStore((state) => state.setChapterReflection);
  const setStage = useAppStore((state) => state.setStage);
  const resetFlow = useAppStore((state) => state.resetFlow);

  const [respuesta, setRespuesta] = useState(chapterReflection || '');
  const [evaluando, setEvaluando] = useState(false);
  const [evaluacion, setEvaluacion] = useState<EvaluacionPreconceptual | null>(null);
  const [modoRehacer, setModoRehacer] = useState(false);

  const textoLimpio = respuesta.trim();
  const puedeEvaluar = textoLimpio.length >= 20 && !evaluando;

  const handleEvaluarConIA = async () => {
    if (!puedeEvaluar) return;
    setEvaluando(true);
    try {
      const resultado = await evaluarRespuestaPreconceptual({
        tituloCapitulo: capitulo.title,
        desafio: capitulo.challenge,
        respuesta: textoLimpio
      });
      setEvaluacion(resultado);
      setModoRehacer(false);
      setChapterReflection(textoLimpio);

      try {
        const actual = await obtenerBorradorDeNube();
        await guardarBorradorEnNube({
          stage: 'reflexionar',
          selectedChapterId: capitulo.id,
          chapterReflection: textoLimpio,
          sessionName: actual?.sessionName || '',
          turnos: actual?.turnos || [],
          showChat: Boolean(actual?.showChat),
          isClosing: Boolean(actual?.isClosing),
          conclusion: actual?.conclusion || '',
          savedNotes: actual?.savedNotes || [],
          porcentajePreconceptual: resultado.porcentajeOptimo,
          origenEvaluacionPreconceptual: resultado.origen
        });
      } catch (error) {
        console.error('No se pudo guardar el porcentaje preconceptual:', error);
      }
    } finally {
      setEvaluando(false);
    }
  };

  const handleRehacer = () => {
    setModoRehacer(true);
  };

  const handleAvanzar = (e: React.FormEvent) => {
    e.preventDefault();
    if (textoLimpio.length < 20) return;
    setChapterReflection(textoLimpio);
    setStage('leer');
  };

  return (
    <div className="min-h-full w-full flex items-center justify-center px-4 pt-16 pb-10 md:px-8 animate-fade-in-up">
      <div className="w-full max-w-3xl p-6 md:p-10 my-4 rounded-sm shadow-2xl border border-sky-300/35 bg-sky-950/25 backdrop-blur-[3px] text-white relative">
        <button
          type="button"
          onClick={resetFlow}
          className="absolute top-5 left-5 text-sky-200/80 hover:text-white transition-colors"
          aria-label="Volver a la selección"
          title="Volver a la escena de ejes"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
        </button>

        <div className="text-center mb-6 mt-3">
          <span className="text-sky-200 font-sans text-xs font-bold tracking-widest uppercase mb-2 block drop-shadow">
            Respuesta Preconceptual · Apoyo Formativo
          </span>
          <h2 className="font-display text-2xl md:text-4xl text-white mb-3 drop-shadow">
            {capitulo.title}
          </h2>
          <div className="w-16 h-0.5 bg-sky-300/60 mx-auto mb-4" />
          <p className="font-serif text-lg md:text-xl text-sky-50/95 italic drop-shadow">
            &ldquo;{capitulo.challenge}&rdquo;
          </p>
        </div>

        <form onSubmit={handleAvanzar} className="space-y-5">
          {/* Cuadro único de respuesta */}
          <div className="flex flex-col">
            <label
              htmlFor="respuesta-preconceptual"
              className="font-sans text-xs font-bold text-sky-100 uppercase tracking-wider mb-2 flex items-center justify-between drop-shadow"
            >
              <span>Tu respuesta</span>
              <span className="text-[10px] text-sky-200/80">
                {textoLimpio.length >= 20 ? 'Lista para revisar o avanzar' : 'Mín. 20 caracteres'}
              </span>
            </label>
            <textarea
              id="respuesta-preconceptual"
              value={respuesta}
              onChange={(e) => {
                setRespuesta(e.target.value);
                if (modoRehacer) setModoRehacer(false);
              }}
              className="w-full h-44 md:h-48 p-4 border border-sky-300/35 rounded-sm focus:outline-none focus:ring-2 focus:ring-sky-300/45 focus:border-sky-200 font-serif text-base md:text-lg leading-relaxed resize-none text-white placeholder:text-sky-100/55 bg-slate-950/35 backdrop-blur-[1px]"
              placeholder="Escribe tu postura frente a la pregunta, explica por qué la sostienes con tus argumentos y suma un ejemplo concreto de la calle o de tu experiencia..."
              required
            />
          </div>

          {/* Retroalimentación formativa IA */}
          {evaluacion && !modoRehacer && (
            <div className="rounded-sm border border-sky-300/40 bg-slate-950/45 backdrop-blur-[2px] p-4 md:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-300/25 pb-3">
                <div>
                  <span className="text-[11px] font-sans uppercase tracking-widest text-sky-200 block">
                    Porcentaje de respuesta óptima
                  </span>
                  <span className="text-xs text-sky-100/75">
                    {evaluacion.origen === 'ia'
                      ? 'Retroalimentación generada con IA'
                      : 'Estimación formativa local (sin clave IA)'}
                  </span>
                </div>
                <div className="text-2xl md:text-3xl font-display font-semibold text-sky-200">
                  {evaluacion.porcentajeOptimo}%
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {evaluacion.criterios.map((c) => (
                  <div
                    key={c.id}
                    className="p-3 rounded-sm border border-sky-300/25 bg-sky-950/30"
                  >
                    <div className="flex items-center justify-between text-xs font-sans uppercase tracking-wider text-sky-100">
                      <span>{c.label}</span>
                      <span className="font-bold text-sky-200">{c.puntaje}/25</span>
                    </div>
                    <p className="text-xs text-sky-50/90 mt-1 leading-snug">{c.comentario}</p>
                  </div>
                ))}
              </div>

              {evaluacion.consejos.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[11px] font-sans uppercase tracking-widest text-sky-200 block">
                    Consejos para perfeccionar
                  </span>
                  <ul className="list-disc list-inside text-sm font-serif text-sky-50/95 space-y-1">
                    {evaluacion.consejos.map((consejo, idx) => (
                      <li key={idx}>{consejo}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleRehacer}
                  className="px-4 py-2 text-xs font-sans uppercase tracking-wider rounded-sm border border-sky-300/50 bg-sky-900/45 hover:bg-sky-800/65 text-white transition-colors"
                >
                  Rehacer respuesta
                </button>
              </div>
            </div>
          )}

          {/* Acciones */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={handleEvaluarConIA}
              disabled={!puedeEvaluar}
              className="flex-1 bg-sky-900/55 hover:bg-sky-800/75 text-sky-100 border border-sky-300/50 py-3.5 px-4 font-sans uppercase tracking-widest text-xs md:text-sm transition-colors rounded-sm disabled:opacity-45 disabled:cursor-not-allowed"
            >
              {evaluando
                ? 'Analizando respuesta...'
                : evaluacion
                  ? 'Reevaluar con IA'
                  : 'Pedir apoyo formativo IA'}
            </button>

            <button
              type="submit"
              disabled={textoLimpio.length < 20}
              className="flex-1 bg-sky-950/75 hover:bg-sky-900/90 text-white border border-sky-300/55 py-3.5 px-4 font-sans uppercase tracking-widest text-xs md:text-sm transition-colors rounded-sm disabled:opacity-45 disabled:cursor-not-allowed flex justify-center items-center gap-2 group"
            >
              Inscribir mi postura y avanzar
              <svg
                className="w-4 h-4 transform group-hover:translate-x-1 transition-transform"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M14 5l7 7m0 0l-7 7m7-7H3"
                />
              </svg>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}