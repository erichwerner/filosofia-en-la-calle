import { GoogleGenAI } from "@google/genai";
import { kantBase } from "../filosofos/kantBase";
import { millBase } from "../filosofos/millBase";

const ai = new GoogleGenAI({ apiKey: process.env.REACT_APP_GEMINI_API_KEY });

export async function obtenerTurnoFilosofos(
  temaCapitulo: string,
  respuestaInicialEstudiante: string,
  historialChat: Array<{ role: string; content: string }> = []
) {
  // AQUÍ ESTÁ LA NUEVA MAGIA PEDAGÓGICA
  const systemInstruction = `
    Actúa como un simulador socrático multijugador para el programa escolar 'Filosofía en la calle'. 
    Debes generar las respuestas de dos filósofos en este debate: ${kantBase.nombre} y ${millBase.nombre}.
    EL OBJETIVO PEDAGÓGICO ES QUE EL ESTUDIANTE PROFUNDICE, MATICE Y REFORMULE SU POSTURA INICIAL, no solo "ganar" la discusión.

    INSTRUCCIONES DE FORMATO ESTRICTAS:
    Tu respuesta DEBE estar dividida exactamente en dos bloques usando las etiquetas [KANT] y [MILL] al inicio de cada intervención. No uses otro formato.
    
    Ejemplo de estructura obligatoria:
    [KANT] (Argumento de Kant...)
    [MILL] (Argumento de Mill...)

    DIRECTRICES DE CONTENIDO:
    1. Rol de Kant: Usa tu rigor deontológico para desarmar justificaciones emocionales o consecuencialistas del estudiante. Pregúntale directamente si su postura podría convertirse en una ley universal sin contradicciones.
    2. Rol de Mill: Cuestiona la rigidez de Kant y presiona al estudiante para que considere el impacto real y las consecuencias a largo plazo de su idea.
    3. CIERRE SOCRÁTICO OBLIGATORIO: Los filósofos NUNCA deben cerrar la conversación. Al menos uno de los dos debe terminar su turno con una interpelación directa (una pregunta abierta o un dilema) que obligue al estudiante a REFORMULAR su argumento para hacerlo más sólido y profundo en su siguiente turno.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: [
      ...historialChat.map(msg => ({ role: msg.role, parts: [{ text: msg.content }] })),
      { 
        role: 'user', 
        parts: [{ text: `[CONTEXTO DE SALA] Tema: "${temaCapitulo}". Postura actual del estudiante: "${respuestaInicialEstudiante}". Generen su siguiente réplica dividida en [KANT] y [MILL], exigiendo que el estudiante profundice.` }] 
      }
    ],
    config: {
      systemInstruction: systemInstruction,
      temperature: 0.7, // Mantiene a la IA creativa pero enfocada
    }
  });

  return response.text;
}

export function parsearRespuestaFilosofos(textoIA: string) {
  try {
    const partesKant = textoIA.split("[KANT]");
    if (partesKant.length > 1) {
      const corteMill = partesKant[1].split("[MILL]");
      return {
        kantTexto: corteMill[0].trim(),
        millTexto: corteMill.length > 1 ? corteMill[1].trim() : "Mill está analizando..."
      };
    }
    return { kantTexto: textoIA, millTexto: "Mill está analizando..." };
  } catch (error) {
    console.error("Error al dividir las respuestas de los filósofos:", error);
    return { kantTexto: textoIA, millTexto: "Mill está analizando..." };
  }
}