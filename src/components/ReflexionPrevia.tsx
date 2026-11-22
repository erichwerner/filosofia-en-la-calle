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
    <div className="min-h-screen bg-parchment flex items-center justify-center p-4 md:p-8 overflow-y-auto animate-fade-in-up">
      <div className="bg-white max-w-2xl w-full p-8 md:p-12 my-8 rounded-sm shadow-xl border border-stone-200 relative">
        
        <button 
          onClick={resetFlow}
          className="absolute top-6 left-6 text-stone-400 hover:text-crimson transition-colors"
          aria-label="Volver a la selección"
          title="Volver a los capítulos"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>

        <div className="text-center mb-8 mt-4">
          <span className="text-crimson font-sans text-xs font-bold tracking-widest uppercase mb-3 block">
            Propuesta Preconceptual
          </span>
          <h2 className="font-display text-3xl md:text-4xl text-ink mb-4">
            {capitulo.title}
          </h2>
          <div className="w-16 h-1 bg-crimson mx-auto mb-6 opacity-50"></div>
          
          <p className="font-serif text-xl text-stone-700 italic">
            "{capitulo.challenge}"
          </p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 1. PROPUESTA */}
          <div className="flex flex-col">
            <label htmlFor="propuesta" className="font-sans text-xs font-bold text-stone-700 uppercase tracking-wider mb-2 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-crimson/10 text-crimson flex items-center justify-center text-[11px]">1</span>
                Tu Propuesta (Tesis)
              </span>
              <span className={`text-[10px] ${isPropuestaValida ? 'text-emerald-600' : 'text-stone-400'}`}>
                {isPropuestaValida ? '✓ Lista' : 'Mín. 10 caracteres'}
              </span>
            </label>
            <textarea
              id="propuesta"
              value={propuesta}
              onChange={(e) => setPropuesta(e.target.value)}
              className="w-full h-24 p-4 border border-stone-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-crimson/30 focus:border-crimson font-serif text-base resize-none text-ink bg-stone-50/50"
              placeholder="Responde directamente a la pregunta del capítulo. Ej: 'Creo que sí se debe decir la verdad, porque...'"
              required
            />
          </div>

          {/* 2. ARGUMENTACIÓN */}
          <div className="flex flex-col">
            <label htmlFor="argumentacion" className="font-sans text-xs font-bold text-stone-700 uppercase tracking-wider mb-2 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-crimson/10 text-crimson flex items-center justify-center text-[11px]">2</span>
                Tu Argumentación (El porqué)
              </span>
              <span className={`text-[10px] ${isArgumentacionValida ? 'text-emerald-600' : 'text-stone-400'}`}>
                {isArgumentacionValida ? '✓ Lista' : 'Mín. 15 caracteres'}
              </span>
            </label>
            <textarea
              id="argumentacion"
              value={argumentacion}
              onChange={(e) => setArgumentacion(e.target.value)}
              className="w-full h-28 p-4 border border-stone-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-crimson/30 focus:border-crimson font-serif text-base resize-none text-ink bg-stone-50/50"
              placeholder="Explica las razones lógicas o morales que sostienen tu propuesta..."
              required
            />
          </div>

          {/* 3. EVIDENCIA */}
          <div className="flex flex-col">
            <label htmlFor="evidencia" className="font-sans text-xs font-bold text-stone-700 uppercase tracking-wider mb-2 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-crimson/10 text-crimson flex items-center justify-center text-[11px]">3</span>
                Tu Evidencia (Caso o ejemplo)
              </span>
              <span className={`text-[10px] ${isEvidenciaValida ? 'text-emerald-600' : 'text-stone-400'}`}>
                {isEvidenciaValida ? '✓ Lista' : 'Mín. 15 caracteres'}
              </span>
            </label>
            <textarea
              id="evidencia"
              value={evidencia}
              onChange={(e) => setEvidencia(e.target.value)}
              className="w-full h-28 p-4 border border-stone-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-crimson/30 focus:border-crimson font-serif text-base resize-none text-ink bg-stone-50/50"
              placeholder="Respalda tu idea con un ejemplo concreto de la vida real, una noticia, película o experiencia..."
              required
            />
          </div>
          
          <button
            type="submit"
            disabled={!isFormValido}
            className="w-full bg-ink text-parchment py-4 font-sans uppercase tracking-widest text-sm hover:bg-stone-800 transition-colors rounded-sm disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2 group"
          >
            Inscribir mi postura y avanzar
            <svg 
              className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
}