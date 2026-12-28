export const OBJETIVO_CARACTERES_HOJA = 1800;
export const MAX_CARACTERES_HOJA = 2200;

export function largoHoja(hoja: string[]): number {
  return hoja.join('\n\n').trim().length;
}

export function partirEnHojasMinimas(
  parrafos: string[],
  objetivoChars = OBJETIVO_CARACTERES_HOJA,
  maxChars = MAX_CARACTERES_HOJA
): string[][] {
  const limpios = parrafos.map((p) => p.replace(/\s+/g, ' ').trim()).filter(Boolean);
  if (limpios.length === 0) return [[]];

  const hojas: string[][] = [];
  let hojaActual: string[] = [];
  let charsActuales = 0;

  for (const parrafo of limpios) {
    const extra = hojaActual.length > 0 ? parrafo.length + 2 : parrafo.length;

    if (hojaActual.length > 0 && charsActuales + extra > maxChars) {
      hojas.push(hojaActual);
      hojaActual = [parrafo];
      charsActuales = parrafo.length;
    } else {
      hojaActual.push(parrafo);
      charsActuales += extra;

      if (charsActuales >= objetivoChars && parrafo.length < maxChars) {
        hojas.push(hojaActual);
        hojaActual = [];
        charsActuales = 0;
      }
    }
  }

  if (hojaActual.length > 0) {
    hojas.push(hojaActual);
  }

  if (hojas.length >= 2) {
    const ultima = hojas[hojas.length - 1];
    const penultima = hojas[hojas.length - 2];
    const totalCombinado = largoHoja(penultima) + largoHoja(ultima) + 2;

    if (totalCombinado <= maxChars + 250) {
      hojas[hojas.length - 2] = [...penultima, ...ultima];
      hojas.pop();
    } else if (penultima.length > 1 && largoHoja(ultima) < objetivoChars * 0.35) {
      const movido = penultima.pop();
      if (movido) {
        ultima.unshift(movido);
      }
    }
  }

  return hojas;
}