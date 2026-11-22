import type { FormEvent } from 'react';

interface PanelRedaccionProps {
  inputValue: string;
  setInputValue: (val: string) => void;
  isThinking: boolean;
  handleSendMessage: (e: FormEvent) => void;
  debateTurnsLength: number;
  setIsClosing: (val: boolean) => void;
}

export default function PanelRedaccion({ inputValue, setInputValue, isThinking, handleSendMessage, debateTurnsLength, setIsClosing }: PanelRedaccionProps) {
  // Detector de Evasión (Regla 5): Requerir longitud mínima
  const isInputTooShort = inputValue.trim().length > 0 && inputValue.trim().length < 50;

  return (
    <>
      <div className="max-w-4xl w-full mb-3 flex justify-between items-end">
        <span className="inline-block bg-crimson text-white font-sans text-[10px] tracking-widest uppercase px-4 py-1 rounded-sm shadow-sm animate-pulse">
          💡 Construye tu defensa
        </span>
        <span className="text-[10px] text-stone-500 uppercase tracking-widest font-sans font-bold">
          (Usa "Enter" para bajar de línea)
        </span>
      </div>

      <form onSubmit={handleSendMessage} className="max-w-4xl w-full mx-auto relative group">
        <div className="absolute inset-0 bg-white shadow-xl shadow-stone-200/50 rounded-sm transform translate-y-1 translate-x-1 border border-stone-200"></div>
        
        <div className="relative bg-white border border-stone-300 rounded-sm p-6 flex flex-col">
          <textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={isThinking}
            placeholder="Redacta tu propuesta de forma profunda. Justifica tus argumentos y asegúrate de responder a AMBOS filósofos..."
            rows={8}
            style={{ textIndent: '2rem' }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                if (inputValue.trim() && !isThinking && !isInputTooShort) {
                  const formEvent = { preventDefault: () => {} } as FormEvent;
                  handleSendMessage(formEvent);
                }
              }
            }}
            className="w-full font-serif text-lg text-ink text-justify focus:outline-none transition-all disabled:opacity-50 resize-y min-h-[150px] whitespace-pre-wrap break-words custom-scrollbar"
          />
          
          {isInputTooShort && (
            <div className="mt-2 text-crimson text-[10px] font-sans uppercase tracking-widest text-center">
              Tu argumento es muy breve. Profundiza tu idea (mínimo 50 caracteres).
            </div>
          )}

          <div className="flex justify-between items-center mt-4 pt-4 border-t border-stone-100">
            <span className="text-[10px] text-stone-400 font-sans uppercase tracking-widest">
              O usa Ctrl+Enter para enviar
            </span>
            <button 
              type="submit" 
              disabled={!inputValue.trim() || isThinking || isInputTooShort}
              className="px-8 py-3 bg-ink text-parchment font-sans text-xs tracking-widest uppercase rounded-sm hover:bg-crimson disabled:opacity-30 disabled:hover:bg-ink transition-colors shadow-sm"
            >
              {isThinking ? 'Procesando Argumento...' : 'Evolucionar Postura'}
            </button>
          </div>
        </div>
      </form>

      <button 
        onClick={() => setIsClosing(true)} 
        disabled={isThinking || debateTurnsLength < 2} 
        className="mt-6 text-[11px] uppercase tracking-widest text-stone-500 hover:text-crimson font-sans font-bold underline decoration-stone-300 underline-offset-4 transition-colors disabled:opacity-50"
      >
        Terminar debate y redactar conclusión final →
      </button>
    </>
  );
}