import type { FormEvent } from 'react';

interface PanelRedaccionProps {
  inputValue: string;
  setInputValue: (val: string) => void;
  isThinking: boolean;
  handleSendMessage: (e: FormEvent) => void;
  debateTurnsLength: number;
  setIsClosing: (val: boolean) => void;
}

export default function PanelRedaccion({
  inputValue,
  setInputValue,
  isThinking,
  handleSendMessage,
  debateTurnsLength,
  setIsClosing
}: PanelRedaccionProps) {
  // Al llegar a 6 turnos (3 de debate + 2 de consejos formales + evaluación final), se cierra el Ágora
  const debateFinalizado = debateTurnsLength >= 6;
  const siguienteRonda = debateTurnsLength + 1;
  const enFaseProfundizacion = siguienteRonda >= 4 && siguienteRonda <= 6;

  // Detector de Evasión: Requerir longitud mínima
  const isInputTooShort = inputValue.trim().length > 0 && inputValue.trim().length < 50;

  if (debateFinalizado) {
    return (
      <div className="max-w-3xl w-full mx-auto bg-emerald-50/90 border border-emerald-300 rounded-sm p-6 lg:p-8 text-center shadow-sm">
        <span className="inline-block bg-emerald-700 text-white font-sans text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-sm mb-3">
          Ágora completado · 6 de 6 rondas
        </span>
        <h3 className="font-display text-xl lg:text-2xl text-ink mb-2">
          Los filósofos ya emitieron su evaluación final
        </h3>
        <p className="font-serif text-sm text-stone-700 mb-6 leading-relaxed">
          Has recorrido las 3 rondas de debate y las 3 instancias de profundización formal. Ahora pasa a
          redactar tu conclusión definitiva y genera tu <strong>Ficha de Protocolo para la Oralidad</strong>.
        </p>
        <button
          type="button"
          onClick={() => setIsClosing(true)}
          className="px-8 py-3.5 bg-ink text-parchment font-sans text-xs font-bold tracking-widest uppercase rounded-sm hover:bg-crimson transition-colors shadow-md"
        >
          Ir a la conclusión final y Ficha Oral →
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="max-w-4xl w-full mb-3 flex flex-wrap justify-between items-end gap-2">
        <span
          className={`inline-block text-white font-sans text-[10px] tracking-widest uppercase px-4 py-1 rounded-sm shadow-sm ${
            enFaseProfundizacion ? 'bg-amber-600' : 'bg-crimson animate-pulse'
          }`}
        >
          {enFaseProfundizacion
            ? `Ronda ${siguienteRonda} de 6 · Profundización formal`
            : `Ronda ${siguienteRonda} de 6 · Construye tu defensa`}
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
            placeholder={
              enFaseProfundizacion
                ? 'Responde a los dos focos formales señalados por los filósofos (aclara tu tesis, fortalece tus argumentos o suma ejemplos concretos)...'
                : 'Redacta tu propuesta de forma profunda. Justifica tus argumentos y asegúrate de responder a AMBOS filósofos...'
            }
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
              {isThinking
                ? 'Procesando Argumento...'
                : siguienteRonda === 6
                  ? 'Enviar y recibir Evaluación Final'
                  : 'Evolucionar Postura'}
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