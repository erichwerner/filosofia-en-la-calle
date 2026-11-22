interface CierreDebateProps {
  finalConclusion: string;
  setFinalConclusion: (val: string) => void;
  sessionName: string;
  setSessionName: (val: string) => void;
  isSaving: boolean;
  handleGuardarEnNube: () => void;
  setIsClosing: (val: boolean) => void;
}

export default function CierreDebate({ finalConclusion, setFinalConclusion, sessionName, setSessionName, isSaving, handleGuardarEnNube, setIsClosing }: CierreDebateProps) {
  return (
    <div className="w-full max-w-4xl mx-auto bg-white p-6 lg:p-8 border-t-4 border-crimson shadow-2xl rounded-sm animate-fade-in-up">
      <h3 className="font-display text-2xl text-ink mb-2">Redacta tu Postura Final</h3>
      <p className="font-serif text-sm text-stone-600 mb-6 italic">Después de dialogar con la razón y el pragmatismo, ¿cuál es tu conclusión definitiva sobre este reto ético?</p>
      
      <textarea
        value={finalConclusion}
        onChange={(e) => setFinalConclusion(e.target.value)}
        placeholder="Escribe aquí tu conclusión definitiva..."
        rows={6}
        className="w-full bg-stone-50 border border-stone-300 rounded-sm p-6 font-serif text-lg text-justify text-ink focus:outline-none focus:ring-1 focus:ring-crimson transition-all mb-4 shadow-inner resize-y"
      />
      
      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
        <input
          type="text"
          placeholder="Nombra esta sesión (Ej: Debate sobre la mentira)"
          value={sessionName}
          onChange={(e) => setSessionName(e.target.value)}
          className="flex-1 px-4 py-3 bg-white border border-stone-300 rounded-sm font-sans text-xs focus:outline-none focus:border-crimson"
        />
        <button
          onClick={handleGuardarEnNube}
          disabled={!sessionName.trim() || !finalConclusion.trim() || isSaving}
          className="px-6 py-3 bg-ink text-parchment font-sans text-xs tracking-widest uppercase rounded-sm hover:bg-crimson disabled:opacity-50 transition-colors whitespace-nowrap shadow-md"
        >
          {isSaving ? 'Guardando...' : 'Guardar Conclusión Final'}
        </button>
      </div>

      <div className="text-center mt-6">
        <button onClick={() => setIsClosing(false)} className="text-[10px] uppercase tracking-widest text-stone-400 hover:text-stone-700 font-sans">
          ← Aún no he terminado, volver al debate
        </button>
      </div>
    </div>
  );
}