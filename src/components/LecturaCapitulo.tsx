import { useEffect, useRef } from 'react';
import type { TerminoGlosario } from '../data/types';
import LectorVoz from './LectorVoz';
import TextoEnriquecido from './TextoEnriquecido';

interface LecturaCapituloProps {
  textoCapitulo: string;
  chapterReflection: string;
  isCheckpoint1Passed: boolean;
  isCheckpoint2Passed: boolean;
  savedNotes: string[];
  onOpenModal: (tipo: 1 | 2) => void;
  onTermClick: (termino: TerminoGlosario) => void;
}

export default function LecturaCapitulo({
  textoCapitulo,
  chapterReflection,
  isCheckpoint1Passed,
  isCheckpoint2Passed,
  savedNotes,
  onOpenModal,
  onTermClick
}: LecturaCapituloProps) {
  const sentinel1Ref = useRef<HTMLDivElement | null>(null);
  const sentinel2Ref = useRef<HTMLDivElement | null>(null);
  const hayTexto = textoCapitulo.trim().length > 0;

  // Detector de scroll para disparar las paradojas solo cuando el texto ya cargó
  useEffect(() => {
    if (!hayTexto) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            if (entry.target === sentinel1Ref.current && !isCheckpoint1Passed) {
              onOpenModal(1);
            } else if (entry.target === sentinel2Ref.current && isCheckpoint1Passed && !isCheckpoint2Passed) {
              onOpenModal(2);
            }
          }
        });
      },
      { threshold: 0.5 }
    );

    if (sentinel1Ref.current && !isCheckpoint1Passed) observer.observe(sentinel1Ref.current);
    if (sentinel2Ref.current && isCheckpoint1Passed && !isCheckpoint2Passed) observer.observe(sentinel2Ref.current);

    return () => observer.disconnect();
  }, [hayTexto, isCheckpoint1Passed, isCheckpoint2Passed, onOpenModal]);

  const paragraphs = hayTexto ? textoCapitulo.split('\n') : [];
  const third = Math.max(1, Math.floor(paragraphs.length / 3));
  const part1 = paragraphs.slice(0, third);
  const part2 = paragraphs.slice(third, third * 2);
  const part3 = paragraphs.slice(third * 2);

  return (
    <div className="max-w-4xl mx-auto pb-16 animate-fade-in-up w-full">
      {chapterReflection && (
        <div className="mb-10 p-6 bg-parchment/50 border-l-4 border-crimson rounded-r-sm italic font-serif text-stone-700 shadow-sm max-w-3xl mx-auto whitespace-pre-line">
          <span className="block font-sans text-xs font-bold tracking-widest uppercase text-crimson mb-2 not-italic">
            Tu postura preconceptual:
          </span>
          {chapterReflection}
        </div>
      )}

      <div className="bg-white border border-stone-200 shadow-md p-8 lg:p-14 rounded-sm text-ink font-serif text-lg leading-loose relative max-w-3xl mx-auto">
        {!hayTexto ? (
          <p className="font-serif italic text-stone-500 text-center py-12">
            Cargando lectura del capítulo...
          </p>
        ) : (
          <>
            <LectorVoz texto={textoCapitulo} />
            <hr className="my-8 border-stone-200" />

            {/* TERCIO 1 */}
            {part1.map((paragraph: string, idx: number) => (
              <p key={`p1-${idx}`} className={paragraph.trim() === '' ? 'h-4' : 'mb-6 text-justify'}>
                <TextoEnriquecido texto={paragraph} onTermClick={onTermClick} />
              </p>
            ))}

            {!isCheckpoint1Passed && <div ref={sentinel1Ref} className="h-8 w-full" />}

            {isCheckpoint1Passed && savedNotes[0] && (
              <div className="lg:float-right lg:-mr-24 lg:ml-8 lg:w-64 my-6 p-5 bg-amber-50/95 border border-amber-200 border-l-4 border-l-amber-500 rounded-r-sm shadow-md relative animate-fade-in-up transform lg:rotate-2 hover:rotate-0 transition-transform z-10 group">
                <div className="absolute -top-3 left-4 bg-amber-500 text-white text-[10px] uppercase tracking-widest font-bold px-3 py-1 rounded-sm shadow-sm">
                  Paradoja 1 · La grieta
                </div>
                <button
                  onClick={() => onOpenModal(1)}
                  className="absolute top-2 right-2 p-1 text-amber-700 hover:text-amber-950 transition-colors opacity-60 group-hover:opacity-100"
                  title="Editar paradoja"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                    />
                  </svg>
                </button>
                <p className="font-sans text-sm text-stone-800 italic mt-3 whitespace-pre-wrap leading-relaxed">
                  "{savedNotes[0]}"
                </p>
              </div>
            )}

            {/* TERCIO 2 */}
            {isCheckpoint1Passed && (
              <div className="transition-all duration-700 animate-fade-in">
                {part2.map((paragraph: string, idx: number) => (
                  <p key={`p2-${idx}`} className={paragraph.trim() === '' ? 'h-4' : 'mb-6 text-justify'}>
                    <TextoEnriquecido texto={paragraph} onTermClick={onTermClick} />
                  </p>
                ))}
              </div>
            )}

            {isCheckpoint1Passed && !isCheckpoint2Passed && <div ref={sentinel2Ref} className="h-8 w-full" />}

            {isCheckpoint2Passed && savedNotes[1] && (
              <div className="lg:float-right lg:-mr-24 lg:ml-8 lg:w-64 my-6 p-5 bg-orange-50/95 border border-orange-200 border-l-4 border-l-orange-500 rounded-r-sm shadow-md relative animate-fade-in-up transform lg:-rotate-1 hover:rotate-0 transition-transform z-10 group">
                <div className="absolute -top-3 left-4 bg-orange-500 text-white text-[10px] uppercase tracking-widest font-bold px-3 py-1 rounded-sm shadow-sm">
                  Paradoja 2 · El costo oculto
                </div>
                <button
                  onClick={() => onOpenModal(2)}
                  className="absolute top-2 right-2 p-1 text-orange-700 hover:text-orange-950 transition-colors opacity-60 group-hover:opacity-100"
                  title="Editar paradoja"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                    />
                  </svg>
                </button>
                <p className="font-sans text-sm text-stone-800 italic mt-3 whitespace-pre-wrap leading-relaxed">
                  "{savedNotes[1]}"
                </p>
              </div>
            )}

            {/* TERCIO 3 */}
            {isCheckpoint2Passed && (
              <div className="transition-all duration-700 animate-fade-in mt-6 clear-both">
                {part3.map((paragraph: string, idx: number) => (
                  <p key={`p3-${idx}`} className={paragraph.trim() === '' ? 'h-4' : 'mb-6 text-justify'}>
                    <TextoEnriquecido texto={paragraph} onTermClick={onTermClick} />
                  </p>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}