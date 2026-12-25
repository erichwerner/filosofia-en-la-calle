import React, { useState } from 'react';
import { useAppStore } from '../store';

interface ReflexionPreviaProps {
  capitulo: {
    id: string;
    title: string;
    challenge: string;
  };
}

export default function ReflexionPrevia({ capitulo }: ReflexionPreviaProps) {
  const [propuesta, setPropuesta] = useState('');
  const [argumentacion, setArgumentacion] = useState('');
  const [evidencia, setEvidencia] = useState('');

  const setChapterReflection = useAppStore((state) => state.setChapterReflection);
  const setStage = useAppStore((state) => state.setStage);
  const resetFlow = useAppStore((state) => state.resetFlow);

  const isPropuestaValida = propuesta.trim().length >= 10;
  const isArgumentacionValida = argumentacion.trim().length >= 15;
  const isEvidenciaValida = evidencia.trim().length >= 15;
  const isFormValido = isPropuestaValida && isArgumentacionValida && isEvidenciaValida;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (isFormValido) {
      const reflexionEstructurada = `PROPUESTA: ${propuesta.trim()}\nARGUMENTACIÓN: ${argumentacion.trim()}\nEVIDENCIA: ${evidencia.trim()}`;
      setChapterReflection(reflexionEstructurada);
      setStage('leer');
    }
  };

  return (
    <div className="min-h-full w-full flex items-center justify-center px-4 pt-16 pb-10 md:px-8 animate-fade-in-up">
      <div className="w-full max-w-2xl p-6 md:p-10 my-4 rounded-sm shadow-2xl border border-sky-300/35 bg-sky-950/25 backdrop-blur-[3px] text-white relative">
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

        <div className="text-center mb-7 mt-4">
          <span className="text-sky-200 font-sans text-xs font-bold tracking-widest uppercase mb-2 block drop-shadow">
            Propuesta Preconceptual
          </span>
          <h2 className="font-display text-2xl md:text-4xl text-white mb-3 drop-shadow">
            {capitulo.title}
          </h2>
          <div className="w-16 h-0.5 bg-sky-300/60 mx-auto mb-4" />

          <p className="font-serif text-lg md:text-xl text-sky-50/95 italic drop-shadow">
            &ldquo;{capitulo.challenge}&rdquo;
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* 1. PROPUESTA */}
          <div className="flex flex-col">
            <label
              htmlFor="propuesta"
              className="font-sans text-xs font-bold text-sky-100 uppercase tracking-wider mb-2 flex items-center justify-between drop-shadow"
            >
              <span className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-sky-400/20 border border-sky-300/40 text-sky-100 flex items-center justify-center text-[11px]">
                  1
                </span>
                Tu Propuesta (Tesis)
              </span>
              <span
                className={`text-[10px] ${
                  isPropuestaValida ? 'text-sky-200' : 'text-sky-200/60'
                }`}
              >
                {isPropuestaValida ? '✓ Lista' : 'Mín. 10 caracteres'}
              </span>
            </label>
            <textarea
              id="propuesta"
              value={propuesta}
              onChange={(e) => setPropuesta(e.target.value)}
              className="w-full h-24 p-4 border border-sky-300/30 rounded-sm focus:outline-none focus:ring-2 focus:ring-sky-300/40 focus:border-sky-200 font-serif text-base resize-none text-white placeholder:text-sky-100/55 bg-slate-950/35 backdrop-blur-[1px]"
              placeholder="Responde directamente a la pregunta del capítulo. Ej: 'Creo que sí se debe decir la verdad, porque...'"
              required
            />
          </div>

          {/* 2. ARGUMENTACIÓN */}
          <div className="flex flex-col">
            <label
              htmlFor="argumentacion"
              className="font-sans text-xs font-bold text-sky-100 uppercase tracking-wider mb-2 flex items-center justify-between drop-shadow"
            >
              <span className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-sky-400/20 border border-sky-300/40 text-sky-100 flex items-center justify-center text-[11px]">
                  2
                </span>
                Tu Argumentación (El porqué)
              </span>
              <span
                className={`text-[10px] ${
                  isArgumentacionValida ? 'text-sky-200' : 'text-sky-200/60'
                }`}
              >
                {isArgumentacionValida ? '✓ Lista' : 'Mín. 15 caracteres'}
              </span>
            </label>
            <textarea
              id="argumentacion"
              value={argumentacion}
              onChange={(e) => setArgumentacion(e.target.value)}
              className="w-full h-28 p-4 border border-sky-300/30 rounded-sm focus:outline-none focus:ring-2 focus:ring-sky-300/40 focus:border-sky-200 font-serif text-base resize-none text-white placeholder:text-sky-100/55 bg-slate-950/35 backdrop-blur-[1px]"
              placeholder="Explica las razones lógicas o morales que sostienen tu propuesta..."
              required
            />
          </div>

          {/* 3. EVIDENCIA */}
          <div className="flex flex-col">
            <label
              htmlFor="evidencia"
              className="font-sans text-xs font-bold text-sky-100 uppercase tracking-wider mb-2 flex items-center justify-between drop-shadow"
            >
              <span className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-sky-400/20 border border-sky-300/40 text-sky-100 flex items-center justify-center text-[11px]">
                  3
                </span>
                Tu Evidencia (Caso o ejemplo)
              </span>
              <span
                className={`text-[10px] ${
                  isEvidenciaValida ? 'text-sky-200' : 'text-sky-200/60'
                }`}
              >
                {isEvidenciaValida ? '✓ Lista' : 'Mín. 15 caracteres'}
              </span>
            </label>
            <textarea
              id="evidencia"
              value={evidencia}
              onChange={(e) => setEvidencia(e.target.value)}
              className="w-full h-28 p-4 border border-sky-300/30 rounded-sm focus:outline-none focus:ring-2 focus:ring-sky-300/40 focus:border-sky-200 font-serif text-base resize-none text-white placeholder:text-sky-100/55 bg-slate-950/35 backdrop-blur-[1px]"
              placeholder="Respalda tu idea con un ejemplo concreto de la vida real, una noticia, película o experiencia..."
              required
            />
          </div>

          <button
            type="submit"
            disabled={!isFormValido}
            className="w-full bg-sky-950/65 hover:bg-sky-900/80 text-white border border-sky-300/45 py-4 font-sans uppercase tracking-widest text-sm transition-colors rounded-sm disabled:opacity-45 disabled:cursor-not-allowed flex justify-center items-center gap-2 group backdrop-blur-[2px]"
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
        </form>
      </div>
    </div>
  );
}