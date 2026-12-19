interface ModalAsaltoProps {
  tipo: 1 | 2;
  yaRespondido: boolean;
  pregunta: string;
  texto: string;
  onTextoChange: (valor: string) => void;
  onGuardar: () => void;
  onCerrar: () => void;
}

export default function ModalAsalto({
  tipo,
  yaRespondido,
  pregunta,
  texto,
  onTextoChange,
  onGuardar,
  onCerrar
}: ModalAsaltoProps) {
  const esPrimera = tipo === 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/25 backdrop-blur-md animate-fade-in">
      <div
        className={`bg-[#FDF8F0] border-2 shadow-[0_25px_60px_-15px_rgba(120,53,15,0.25)] rounded-xl max-w-lg w-full p-8 relative animate-fade-in-up ${
          esPrimera ? 'border-amber-300/80' : 'border-orange-300/80'
        }`}
      >
        {yaRespondido && (
          <button
            onClick={onCerrar}
            className="absolute top-5 right-5 text-amber-800/50 hover:text-amber-900 transition-colors"
            title="Cancelar edición"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}

        <div className="flex items-center gap-3 mb-5">
          <span
            className={`flex items-center justify-center w-9 h-9 rounded-full font-serif font-bold text-lg shadow-inner ${
              esPrimera ? 'bg-amber-200/80 text-amber-900' : 'bg-orange-200/80 text-orange-900'
            }`}
          >
            !
          </span>
          <div>
            <span
              className={`text-[10px] font-sans font-bold uppercase tracking-[0.2em] block ${
                esPrimera ? 'text-amber-700' : 'text-orange-700'
              }`}
            >
              {esPrimera ? 'Paradoja 1 · La grieta' : 'Paradoja 2 · El costo oculto'}
            </span>
            <h3 className="font-display text-xl text-stone-800 leading-tight">
              {esPrimera ? 'Pon a prueba esta primera postura' : 'Pon a prueba esta segunda postura'}
            </h3>
          </div>
        </div>

        <p className="font-serif text-lg text-stone-800 mb-6 leading-relaxed">{pregunta}</p>

        <textarea
          autoFocus
          value={texto}
          onChange={(e) => onTextoChange(e.target.value)}
          placeholder="Imagina un caso límite o una consecuencia contradictoria..."
          className={`w-full bg-white/90 text-stone-800 border rounded-lg p-4 text-base font-serif resize-none focus:outline-none focus:ring-2 transition-all h-32 mb-5 shadow-inner placeholder-stone-400 ${
            esPrimera
              ? 'border-amber-200 focus:ring-amber-400/50 focus:border-amber-400'
              : 'border-orange-200 focus:ring-orange-400/50 focus:border-orange-400'
          }`}
        />

        <div className="flex items-center justify-between gap-4">
          <span className="text-xs font-sans text-amber-800/70">
            Quedará al margen y te servirá para tu exposición final.
          </span>
          <button
            onClick={onGuardar}
            disabled={!texto.trim()}
            className={`px-6 py-2.5 text-amber-50 font-sans font-semibold uppercase tracking-widest text-xs rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-md ${
              esPrimera ? 'bg-amber-700 hover:bg-amber-800' : 'bg-orange-700 hover:bg-orange-800'
            }`}
          >
            {yaRespondido ? 'Actualizar paradoja' : 'Guardar y seguir'}
          </button>
        </div>
      </div>
    </div>
  );
}