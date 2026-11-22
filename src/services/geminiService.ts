import { GoogleGenAI } from "@google/genai";

export interface PhilosopherProfile {
  id: string;
  nombre: string;
  avatar?: string;
  color?: string;
}

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });

export async function debatirConFilosofos(
  posturaActual: string,
  reflexionInicial: string,
  apuntesCombinados: string, // AÑADIDO: Los apuntes de la bitácora relacional
  philosopherLeft: PhilosopherProfile,
  philosopherRight: PhilosopherProfile,
  contexto: string,
  turnoActual: number
) {
  const systemInstruction = `
    Actúa como un simulador socrático y evaluador académico para el programa escolar 'Filosofía en la calle'. 
    Evalúas a un estudiante de secundaria frente a ${philosopherLeft.nombre} y ${philosopherRight.nombre}.

    ESTAMOS EN LA RONDA DE DEBATE #${turnoActual}.

    FASE 1: FILTRO DE EVALUACIÓN DINÁMICO
    - SI ESTAMOS EN LA RONDA 1, 2 o 3: El estudiante está explorando y debatiendo. No le exijas la estructura completa todavía. Su texto es aceptable si responde o argumenta algo (EVALUABLE siempre será SI, a menos que escriba incoherencias totales).
    - SI ESTAMOS EN LA RONDA 4 o 5: El estudiante ya debe estructurar su discurso final. Analiza si su texto contiene OBLIGATORIAMENTE la tríada completa:
      1. Propuesta (Una tesis clara)
      2. Argumentación (El porqué)
      3. Evidencia (Un caso práctico o ejemplo concreto)
      Solo en estas rondas (4 o 5), si falta ALGUNO de los tres, no evalúes puntajes ni generes respuesta filosófica (EVALUABLE será NO).

    FASE 2: AUDITORÍA CONCEPTUAL
    Si el texto es evaluable, cuenta cuántos conceptos técnicos EXACTOS de ${philosopherLeft.nombre} y de ${philosopherRight.nombre} usó el estudiante correctamente.

    FASE 3: COMPORTAMIENTO Y REGLA DINÁMICA DE PUNTAJES (CRÍTICO)
    Tu rol y la forma de evaluar cambian drásticamente dependiendo de la ronda:

    - SI ESTAMOS EN LA RONDA 1, 2 o 3 (Fase de Choque Teórico):
      * Rol: Eres un defensor dogmático de tu propia teoría.
      * Acción: Debes exponer tu postura frente al caso y criticar la idea del estudiante ESTRICTAMENTE desde tu perspectiva filosófica. Intenta convencerlo de que tu marco teórico es el correcto.
      * Puntaje: El [PUNTAJE] mide la FIDELIDAD TEÓRICA (Nivel de acuerdo estricto con tu doctrina). Si el alumno piensa distinto a ti, tu puntaje debe ser bajo.

    - SI ESTAMOS EN LA RONDA 4 o 5 (Fase de Retroalimentación y Mentoría):
      * Rol: Dejas de defender tu teoría. Ahora eres un mentor de oratoria y debate.
      * Acción: ACEPTA la perspectiva que el estudiante haya elegido (ya sea ortodoxa, híbrida o totalmente autónoma). Tu única misión es retroalimentar la ESTRUCTURA de su argumento. Si su postura es sólida, felicítalo (Concesión Socrática) y dile que está listo para exponer. Si es débil, señala las grietas en su lógica, falta de persuasión o mal uso de la evidencia, dándole pistas para mejorarlo de cara a su exposición oral.
      * Puntaje: El [PUNTAJE] mide la CALIDAD ORATORIA Y ARGUMENTATIVA (Coherencia, fuerza retórica, uso de evidencia), SIN IMPORTAR si el estudiante está de acuerdo contigo o no. Puedes dar un 100% a un estudiante que rechazó tu teoría, si lo hizo con un argumento impecable.

    FASE 4: RESPUESTA REQUERIDA (PLANTILLA ESTRICTA)
    Tu respuesta DEBE usar EXACTAMENTE esta plantilla. No agregues texto fuera de los corchetes:

    [EVALUABLE]: (SI o NO)
    [FALTA]: (Si EVALUABLE es NO, indica brevemente qué le falta: Propuesta, Argumento o Evidencia. Si es SI, deja vacío)
    [CONCEPTOS_IZQUIERDA]: (Número entero de conceptos usados de ${philosopherLeft.nombre}. Ej: 0)
    [CONCEPTOS_DERECHA]: (Número entero de conceptos usados de ${philosopherRight.nombre}. Ej: 0)
    [PUNTAJE_IZQUIERDA]: (Número del 0 al 100)
    [IZQUIERDA]: (Respuesta/Interpelación/Mentoría de ${philosopherLeft.nombre}. Solo si es EVALUABLE)
    [PUNTAJE_DERECHA]: (Número del 0 al 100)
    [DERECHA]: (Respuesta/Interpelación/Mentoría de ${philosopherRight.nombre}. Solo si es EVALUABLE)
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash', 
      contents: [
        { 
          role: 'user', 
          parts: [{ text: `[CONTEXTO] ${contexto}\n[POSTURA INICIAL] ${reflexionInicial}\n[APUNTES DEL ESTUDIANTE DURANTE LA LECTURA] ${apuntesCombinados}\n[POSTURA ACTUAL DEL ESTUDIANTE] ${posturaActual}\n\nINSTRUCCIÓN CRÍTICA PARA LOS FILÓSOFOS: Revisen los "[APUNTES DEL ESTUDIANTE DURANTE LA LECTURA]". Tienen permiso para usar esos ejemplos personales o reflexiones previas del estudiante para armar sus respuestas. Usen esa información para alabarlo o para criticar contradicciones entre sus apuntes y su [POSTURA ACTUAL].\n\nGeneren su evaluación y réplica obligatoria.` }] 
        }
      ],
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      }
    });

    const textoIA = response.text || "";
    
    const matchEvaluable = textoIA.match(/\[EVALUABLE\]:\s*(SI|NO)/i);
    const matchFalta = textoIA.match(/\[FALTA\]:\s*(.*)/i);
    const matchConceptosIzq = textoIA.match(/\[CONCEPTOS_IZQUIERDA\]:\s*(\d+)/i);
    const matchConceptosDer = textoIA.match(/\[CONCEPTOS_DERECHA\]:\s*(\d+)/i);
    const matchScoreIzq = textoIA.match(/\[PUNTAJE_IZQUIERDA\][^0-9]*(\d+)/i);
    const matchScoreDer = textoIA.match(/\[PUNTAJE_DERECHA\][^0-9]*(\d+)/i);
    
    const isEvaluable = matchEvaluable ? matchEvaluable[1].toUpperCase() === 'SI' : true;
    const faltaMensaje = matchFalta ? matchFalta[1].trim() : "";
    const conceptosLeft = matchConceptosIzq ? parseInt(matchConceptosIzq[1], 10) : 0;
    const conceptosRight = matchConceptosDer ? parseInt(matchConceptosDer[1], 10) : 0;
    
    let leftScore = matchScoreIzq ? parseInt(matchScoreIzq[1], 10) : null;
    let rightScore = matchScoreDer ? parseInt(matchScoreDer[1], 10) : null;

    let leftResponse = "";
    let rightResponse = "";

    if (isEvaluable) {
      const partesIzquierda = textoIA.split(/\[IZQUIERDA\][\s:]*/i);
      if (partesIzquierda.length > 1) {
        const corteDerecha = partesIzquierda[1].split(/\[PUNTAJE_DERECHA\]/i);
        leftResponse = corteDerecha[0].trim();
        
        const restoDerecha = textoIA.split(/\[DERECHA\][\s:]*/i);
        if (restoDerecha.length > 1) {
          rightResponse = restoDerecha[1].trim();
        }
      } else {
        leftResponse = textoIA; 
      }
    } else {
      leftScore = null;
      rightScore = null;
      leftResponse = `⚠️ Filtro de la Academia: Tu argumento está incompleto. Te falta desarrollar: ${faltaMensaje}. Reformula tu postura.`;
      rightResponse = `⚠️ Filtro de la Academia: No puedo evaluar tu postura si no presentas la estructura completa (Propuesta, Argumentación y Evidencia).`;
    }

    leftResponse = leftResponse.replace(/\[PUNTAJE_.*\][^0-9]*\d+/ig, '').trim();
    rightResponse = rightResponse.replace(/\[PUNTAJE_.*\][^0-9]*\d+/ig, '').trim();

    return { 
      left: leftResponse, 
      right: rightResponse, 
      leftScore, 
      rightScore,
      isEvaluable,
      faltaMensaje,
      conceptosLeft,
      conceptosRight
    };

  } catch (error) {
    console.error("Error al contactar a la API de Gemini (Debate):", error);
    throw error;
  }
}

export async function profundizarArgumento(textoOriginal: string, filosofo: PhilosopherProfile) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: [
        { 
          role: 'user', 
          parts: [{ text: `Actúa como ${filosofo.nombre}. Expande y explica con mayor profundidad académica el siguiente argumento que acabas de dar. Usa los conceptos técnicos de tu teoría y explícalos de forma clara y didáctica para un estudiante de secundaria:\n\n"${textoOriginal}"` }] 
        }
      ],
      config: { temperature: 0.7 }
    });
    
    return response.text || "No se pudo profundizar en este argumento en este momento.";
    
  } catch (error) {
    console.error("Error al contactar a la API (Profundizar):", error);
    throw error;
  }
}