import { useState, useEffect } from 'react';
import { generarEntregableFinal } from '../../services/geminiService';
import type { DebateMessage } from './ChatAgora';

interface FichaProtocoloOralidadProps {
  tituloCapitulo: string;
  reto: string;
  reflexionInicial: string;
  asaltos: string[];
  debateTurns: DebateMessage[];
  finalConclusion: string;
  setFinalConclusion: (val: string) => void;
  sessionName: string;
  setSessionName: (val: string) => void;
  isSaving: boolean;
  handleGuardarEnNube: () => void;
  onVolverAlAgora: () => void;
}

export default function FichaProtocoloOralidad({
  tituloCapitulo,
  reto,
  reflexionInicial,
  asaltos,
  debateTurns,
  finalConclusion,
  setFinalConclusion,
  sessionName,
  setSessionName,
  isSaving,
  handleGuardarEnNube,
  onVolverAlAgora
}: FichaProtocoloOralidadProps) {
  const [generando, setGenerando] = useState(
    () => !finalConclusion.trim() && debateTurns.length > 0
  );
  const [error, setError] = useState('');

  const handleReconstruirTextoOral = async () => {
    if (debateTurns.length === 0 || generando) return;
    setGenerando(true);
    setError('');
    try {
      const resultado = await generarEntregableFinal('oral', {
        tituloCapitulo,
        reto,
        reflexionInicial,
        asaltos,
        historialDebate: debateTurns.map((t) => ({
          studentIdea: t.studentIdea,
          leftResponse: t.leftResponse,
          rightResponse: t.rightResponse
        })),
        conclusionFinal: finalConclusion
      });
      setFinalConclusion(resultado);
    } catch (err) {
      console.error(err);
      setError('No se pudo reconstruir el texto de exposición. Intenta nuevamente.');
    } finally {
      setGenerando(false);
    }
  };

  // Si el estudiante llega a esta sección sin texto aún y tiene turnos en el Ágora, lo reconstruye automáticamente
  useEffect(() => {
    if (finalConclusion.trim() || debateTurns.length === 0) return;

    let activo = true;
    generarEntregableFinal('oral', {
      tituloCapitulo,
      reto,
      reflexionInicial,
      asaltos,
      historialDebate: debateTurns.map((t) => ({
        studentIdea: t.studentIdea,
        leftResponse: t.leftResponse,
        rightResponse: t.rightResponse
      })),
      conclusionFinal: finalConclusion
    })
      .then((resultado) => {
        if (activo) setFinalConclusion(resultado);
      })
      .catch((err) => {
        console.error(err);
        if (activo) setError('No se pudo reconstruir el texto de exposición. Intenta nuevamente.');
      })
      .finally(() => {
        if (activo) setGenerando(false);
      });

    return () => {
      activo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="w-full max-w-4xl mx-auto bg-white border border-stone-300 shadow-xl rounded-sm p-6 lg:p-10 mb-12 print:shadow-none print:border-none print:p-0">
      {/* Barra superior de acciones */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-stone-200 print:hidden">
        <button
          type="button"
          onClick={onVolverAlAgora}
          className="text-xs font-sans font-bold uppercase tracking-widest text-stone-500 hover:text-crimson transition-colors"
        >
          ← Volver al Ágora
        </button>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleReconstruirTextoOral}
            disabled={generando || debateTurns.length === 0}
            className="px-4 py-2 bg-parchment border border-stone-300 text-ink hover:border-crimson hover:text-crimson font-sans text-xs font-bold uppercase tracking-widest rounded-sm transition-colors disabled:opacity-50"
          >
            {generando ? 'Reconstruyendo...' : 'Reconstruir desde el Ágora'}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="px-5 py-2 bg-ink text-parchment hover:bg-crimson font-sans text-xs font-bold uppercase tracking-widest rounded-sm transition-colors shadow-sm"
          >
            Imprimir / Guardar PDF
          </button>
        </div>
      </div>

      {/* Encabezado */}
      <header className="border-b-2 border-ink pb-5 mb-8">
        <span className="text-[10px] font-sans font-bold uppercase tracking-[0.25em] text-crimson block mb-1">
          Filosofía en la Calle · Protocolo para la Oralidad
        </span>
        <h2 className="font-display text-2xl lg:text-3xl text-ink leading-tight">
          {tituloCapitulo}
        </h2>
      </header>

      {/* BLOQUE 1: PROBLEMAS INTRODUCTORIOS (Pregunta + 2 Post-its) */}
      <section className="mb-10">
        <h3 className="font-sans text-xs font-bold uppercase tracking-widest text-stone-500 mb-3">
          I. Problemas introductorios
        </h3>

        {/* Pregunta / Reto */}
        <div className="p-4 bg-parchment/70 border-l-4 border-crimson rounded-r-sm mb-5">
          <span className="text-[10px] font-sans font-bold uppercase tracking-widest text-crimson block mb-1">
            Pregunta del capítulo
          </span>
          <p className="font-serif text-base text-ink font-medium leading-relaxed">
            {reto}
          </p>
        </div>

        {/* Los dos Post-its */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-amber-50/90 border border-amber-200 border-l-4 border-l-amber-500 rounded-r-sm">
            <span className="inline-block bg-amber-500 text-white text-[9px] uppercase tracking-widest font-bold px-2 py-0.5 rounded-sm mb-2">
              Post-it 1 · Paradoja inicial
            </span>
            <p className="font-serif text-sm text-stone-800 italic leading-relaxed whitespace-pre-wrap">
              {asaltos[0] ? `"${asaltos[0]}"` : 'Sin registro.'}
            </p>
          </div>

          <div className="p-4 bg-orange-50/90 border border-orange-200 border-l-4 border-l-orange-500 rounded-r-sm">
            <span className="inline-block bg-orange-500 text-white text-[9px] uppercase tracking-widest font-bold px-2 py-0.5 rounded-sm mb-2">
              Post-it 2 · Tensión o costo oculto
            </span>
            <p className="font-serif text-sm text-stone-800 italic leading-relaxed whitespace-pre-wrap">
              {asaltos[1] ? `"${asaltos[1]}"` : 'Sin registro.'}
            </p>
          </div>
        </div>
      </section>

      {/* BLOQUE 2: TEXTO PARA EXPONER RECONSTRUIDO DESDE EL ÁGORA */}
      <section className="mb-8">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-sans text-xs font-bold uppercase tracking-widest text-stone-500">
            II. Texto reconstruido para exponer (Protocolo de Oralidad)
          </h3>
          <span className="text-[10px] font-sans text-stone-400 print:hidden">
            Puedes editar el texto antes de guardar o imprimir
          </span>
        </div>

        {error && (
          <p className="mb-3 text-xs text-crimson font-sans bg-red-50 border border-red-200 px-3 py-2 rounded-sm">
            {error}
          </p>
        )}

        {generando ? (
          <div className="p-8 bg-stone-50 border border-stone-200 rounded-sm text-center font-serif italic text-stone-600 animate-pulse">
            Reconstruyendo tu exposición oral a partir de tus intervenciones en el Ágora...
          </div>
        ) : (
          <>
            {/* Versión editable en pantalla */}
            <textarea
              value={finalConclusion}
              onChange={(e) => setFinalConclusion(e.target.value)}
              rows={14}
              placeholder="Aquí aparecerá tu texto para exponer reconstruido desde el Ágora..."
              className="w-full bg-[#FDFBF7] border border-stone-300 rounded-sm p-6 font-serif text-base text-ink leading-relaxed focus:outline-none focus:ring-1 focus:ring-crimson shadow-inner resize-y print:hidden"
            />
            {/* Versión limpia solo para impresión */}
            <div className="hidden print:block font-serif text-sm text-ink leading-relaxed whitespace-pre-wrap">
              {finalConclusion}
            </div>
          </>
        )}
      </section>

      {/* Guardado final en la nube (se oculta al imprimir) */}
      <div className="pt-6 border-t border-stone-200 flex flex-col sm:flex-row gap-4 items-stretch sm:items-center print:hidden">
        <input
          type="text"
          placeholder="Nombre de tu presentación o sesión (Ej: Exposición sobre la justicia)"
          value={sessionName}
          onChange={(e) => setSessionName(e.target.value)}
          className="flex-1 px-4 py-3 bg-white border border-stone-300 rounded-sm font-sans text-xs focus:outline-none focus:border-crimson"
        />
        <button
          type="button"
          onClick={handleGuardarEnNube}
          disabled={!sessionName.trim() || !finalConclusion.trim() || isSaving}
          className="px-6 py-3 bg-ink text-parchment font-sans text-xs font-bold tracking-widest uppercase rounded-sm hover:bg-crimson disabled:opacity-50 transition-colors whitespace-nowrap shadow-md"
        >
          {isSaving ? 'Guardando...' : 'Guardar Protocolo en la Nube'}
        </button>
      </div>
    </div>
  );
}