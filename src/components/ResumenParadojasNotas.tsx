interface ResumenParadojasNotasProps {
  paradoja1: string;
  paradoja2: string;
  onChangeParadoja1: (valor: string) => void;
  onChangeParadoja2: (valor: string) => void;
}

export default function ResumenParadojasNotas({
  paradoja1,
  paradoja2,
  onChangeParadoja1,
  onChangeParadoja2
}: ResumenParadojasNotasProps) {
  return (
    <section className="mt-8 bg-white/90 border border-stone-300 rounded-sm p-5 space-y-4 shadow-sm">
      <div className="border-b border-stone-200 pb-2">
        <span className="text-[10px] font-sans font-bold uppercase tracking-[0.2em] text-crimson block">
          Revisión final de lectura
        </span>
        <h3 className="font-display text-lg text-ink">
          Paradojas propuestas
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-amber-50/70 border border-amber-200 rounded-sm p-3 space-y-1.5">
          <label htmlFor="resumen-paradoja-1" className="text-xs font-sans font-bold text-ink block">
            Paradoja 1
          </label>
          <textarea
            id="resumen-paradoja-1"
            rows={3}
            value={paradoja1}
            onChange={(e) => onChangeParadoja1(e.target.value)}
            placeholder="Propuesta para Paradoja 1..."
            className="w-full bg-white border border-stone-300 rounded-sm p-2 text-xs font-serif text-ink focus:outline-none focus:border-crimson"
          />
        </div>

        <div className="bg-amber-50/70 border border-amber-200 rounded-sm p-3 space-y-1.5">
          <label htmlFor="resumen-paradoja-2" className="text-xs font-sans font-bold text-ink block">
            Paradoja 2
          </label>
          <textarea
            id="resumen-paradoja-2"
            rows={3}
            value={paradoja2}
            onChange={(e) => onChangeParadoja2(e.target.value)}
            placeholder="Propuesta para Paradoja 2..."
            className="w-full bg-white border border-stone-300 rounded-sm p-2 text-xs font-serif text-ink focus:outline-none focus:border-crimson"
          />
        </div>
      </div>
    </section>
  );
}