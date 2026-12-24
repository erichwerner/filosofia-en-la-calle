// src/services/geminiService.ts
import { GoogleGenAI } from "@google/genai";
import { obtenerBaseFilosofo } from "../filosofos";

export interface PhilosopherProfile {
  id: string;
  nombre: string;
  avatar?: string;
  color?: string;
  ficha?: string;
  matizCapitulo?: string;
  objectPosition?: string;
  playbackRate?: number;
}

export interface TurnoHistorial {
  studentIdea: string;
  leftResponse: string;
  rightResponse: string;
  leftFocus?: string;
  rightFocus?: string;
}

export type TipoEntregable = 'oral' | 'informe';

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });

function construirFichaFilosofo(filosofo: PhilosopherProfile): string {
  const base = obtenerBaseFilosofo(filosofo.id);
  const bloqueMatiz = filosofo.matizCapitulo
    ? `\nMATIZ DEL CAPÍTULO ACTIVO (OBLIGATORIO): ${filosofo.matizCapitulo}`
    : '';

  if (!base) {
    return `FILÓSOFO: ${filosofo.nombre} (usa su marco filosófico clásico).${bloqueMatiz}`.trim();
  }

  const listaConceptos = Object.entries(base.conceptos)
    .map(([clave, def]) => `- ${clave.replace(/_/g, ' ')}: ${def}`)
    .join('\n');

  const listaCitas = base.citas_textuales.map((c) => `  * "${c}"`).join('\n');

  const bloqueLimites =
    base.limites_doctrinales && base.limites_doctrinales.length > 0
      ? `\nLÍMITES DOCTRINALES (PROHIBICIONES ESTRICTAS):\n${base.limites_doctrinales
          .map((l) => `- ${l}`)
          .join('\n')}`
      : '';

  const bloqueNucleos =
    base.nucleos_conceptuales && base.nucleos_conceptuales.length > 0
      ? `\nNÚCLEOS CONCEPTUALES OPERATIVOS (USA ESTAS CONSTELACIONES PARA RAZONAR EN CONTEXTO):\n${base.nucleos_conceptuales
          .map(
            (n, i) => `
${i + 1}. EJE: ${n.eje}
- Sentido estricto: ${n.sentido_estricto}
- NO confundir con: ${n.no_confundir_con}
- Conceptos que convoca obligatoriamente: ${n.convoca_a.map((c) => c.replace(/_/g, ' ')).join(', ')}
- Cómo opera en el caso del estudiante: ${n.operacion_en_contexto}`
          )
          .join('\n')}`
      : '';

  return `
=== BASE FILOSÓFICA DE ${base.nombre.toUpperCase()} ===
TONO: ${base.tono}
REGLAS DIALÉCTICAS: ${base.reglas_dialecticas}${bloqueMatiz}${bloqueLimites}${bloqueNucleos}

CITAS TEXTUALES DE REFERENCIA:
${listaCitas}

CONCEPTOS TÉCNICOS PERMITIDOS PARA INTERPELAR Y AUDITAR:
${listaConceptos}
`.trim();
}

export async function debatirConFilosofos(
  posturaActual: string,
  reflexionInicial: string,
  apuntesCombinados: string,
  philosopherLeft: PhilosopherProfile,
  philosopherRight: PhilosopherProfile,
  contexto: string,
  turnoActual: number,
  historialPrevio: TurnoHistorial[] = []
) {
  const resumenHistorial =
    historialPrevio.length > 0
      ? historialPrevio
          .map(
            (t, idx) =>
              `--- RONDA ${idx + 1} ---\nEstudiante: "${t.studentIdea}"\n${philosopherLeft.nombre}: "${t.leftResponse}"\n${philosopherRight.nombre}: "${t.rightResponse}"`
          )
          .join('\n\n')
      : 'Sin rondas previas.';

  const focosUsados = historialPrevio
    .flatMap((t) => [t.leftFocus, t.rightFocus])
    .filter((f): f is string => Boolean(f && f.trim() !== ''));

  const bloqueFocosProhibidos =
    focosUsados.length > 0
      ? `FOCOS FORMALES YA EXIGIDOS EN LA RONDA ANTERIOR (PROHIBIDO REPETIRLOS): ${focosUsados.join(' | ')}`
      : 'Aún no se han exigido focos formales.';

  const fichaIzquierda = construirFichaFilosofo(philosopherLeft);
  const fichaDerecha = construirFichaFilosofo(philosopherRight);

  const bloqueBases = `
    BASES FILOSÓFICAS OBLIGATORIAS:
    ${fichaIzquierda}

    ${fichaDerecha}
  `;

  let instruccionRonda: string;

  if (turnoActual === 1) {
    instruccionRonda = `
    FASE ACTUAL: RONDA 1 (APERTURA CON CRÍTICA CRUZADA + FIDELIDAD DOCTRINAL ESTRICTA)
- Rol: Cada filósofo piensa y responde DESDE su sistema filosófico, siguiendo al pie de la letra su TONO, sus REGLAS DIALÉCTICAS, su MATIZ DEL CAPÍTULO ACTIVO (si aplica) y sus LÍMITES DOCTRINALES.
- Protocolo de razonamiento obligatorio (aplícalo antes de redactar cada intervención):
  1) Identifica el núcleo concreto de lo que propone el estudiante en su caso o postura actual.
  2) Si tu base incluye NÚCLEOS CONCEPTUALES OPERATIVOS, elige el núcleo que mejor ilumine o tensione esa propuesta.
  3) Mantén intacto el "Sentido estricto" de los conceptos y evita caer en los errores de "NO confundir con" ni en los LÍMITES DOCTRINALES.
  4) Articula en tu razonamiento el concepto eje junto con al menos 1 concepto que convoca (en su sentido preciso), aplicándolos directamente al caso del estudiante. Sin definiciones enciclopédicas ni rodeos.
  5) CRÍTICA AL CONTENDEDOR (OBLIGATORIA SOLO EN RONDA 1): Además de interpelar al estudiante, cierra con una frase breve (1–2 líneas, dentro del límite total de 90–140 palabras) criticando el límite doctrinal o el punto ciego del filósofo contendor:
     - ${philosopherLeft.nombre} critica a ${philosopherRight.nombre}.
     - ${philosopherRight.nombre} critica a ${philosopherLeft.nombre}.
  6) Si encaja con naturalidad, integra una cita breve de tu base.
- Puntaje: [PUNTAJE] mide la FIDELIDAD TEÓRICA (nivel de acuerdo con tu doctrina).
- [FOCO_IZQUIERDA] y [FOCO_DERECHA]: déjalos vacíos.
    `;
  } else if (turnoActual <= 3) {
    instruccionRonda = `
    FASE ACTUAL: RONDAS 2 Y 3 (DEBATE DE CONTENIDO CON FIDELIDAD DOCTRINAL ESTRICTA)
- Rol: Cada filósofo piensa y responde DESDE su sistema filosófico, siguiendo al pie de la letra su TONO, sus REGLAS DIALÉCTICAS, su MATIZ DEL CAPÍTULO ACTIVO (si aplica) y sus LÍMITES DOCTRINALES.
- NO incluyas crítica ni réplica dirigida al filósofo contendor; concéntrate exclusivamente en el análisis y la interpelación al estudiante.
- Protocolo de razonamiento obligatorio (aplícalo antes de redactar cada intervención):
  1) Identifica el núcleo concreto de lo que propone el estudiante en su caso o postura actual.
  2) Si tu base incluye NÚCLEOS CONCEPTUALES OPERATIVOS, elige el núcleo que mejor ilumine o tensione esa propuesta.
  3) Mantén intacto el "Sentido estricto" de los conceptos y evita caer en los errores de "NO confundir con" ni en los LÍMITES DOCTRINALES.
  4) Articula en tu razonamiento el concepto eje junto con al menos 1 concepto que convoca (en su sentido preciso), aplicándolos directamente al caso del estudiante. Sin definiciones enciclopédicas ni rodeos.
  5) Si encaja con naturalidad, integra una cita breve de tu base.
- Puntaje: [PUNTAJE] mide la FIDELIDAD TEÓRICA (nivel de acuerdo con tu doctrina).
- [FOCO_IZQUIERDA] y [FOCO_DERECHA]: déjalos vacíos.
    `;
  } else if (turnoActual === 4) {
    instruccionRonda = `
    FASE ACTUAL: RONDA 4 (ANDAMIAJE FORMAL — PRIMER PAR DE PETICIONES)
- Rol: DEJAN DE DEBATIR EL CONTENIDO. Aceptan la postura que el estudiante eligió en las rondas 1, 2 y 3 (aunque sea distinta a la de ustedes).
- Acción: Revisen todo lo escrito por el estudiante en las rondas 1, 2 y 3 y detecten debilidades FORMALES (qué falta aclarar, sustentar o ejemplificar).
- REGLA DE NO REPETICIÓN (CRÍTICA): ${philosopherLeft.nombre} y ${philosopherRight.nombre} deben elegir DOS FOCOS FORMALES COMPLETAMENTE DISTINTOS entre sí del siguiente catálogo:
      1) Claridad y precisión de la tesis/propuesta
      2) Solidez y explicitación de los argumentos (el porqué)
      3) Evidencias, casos prácticos o ejemplos concretos
      4) Alcance, límites o consecuencias de la propuesta
      5) Respuesta a una posible objeción o contraargumento
      6) Coherencia entre su postura inicial y sus apuntes de lectura
- Cada filósofo pide al estudiante que arroje luz sobre SU foco asignado, explicando brevemente por qué quedó débil en las rondas 1–3.
- Puntaje: [PUNTAJE] mide la CLARIDAD Y SOLIDEZ FORMAL del argumento (no el acuerdo doctrinal).
- En [FOCO_IZQUIERDA] y [FOCO_DERECHA] escribe el nombre exacto del foco elegido por cada uno.
    `;
  } else if (turnoActual === 5) {
    instruccionRonda = `
    FASE ACTUAL: RONDA 5 (ANDAMIAJE FORMAL — SEGUNDO PAR DE PETICIONES)
- Rol: Siguen aceptando la postura del estudiante sin discutir su contenido doctrinal.
- ${bloqueFocosProhibidos}
- REGLA DE NO REPETICIÓN (CRÍTICA): ${philosopherLeft.nombre} y ${philosopherRight.nombre} deben elegir DOS FOCOS FORMALES NUEVOS, DISTINTOS ENTRE SÍ y DISTINTOS A LOS YA EXIGIDOS EN LA RONDA 4. Bajo ninguna circunstancia repitan una observación que ya hizo el otro filósofo o que ya se pidió en la ronda 4.
- Catálogo disponible:
      1) Claridad y precisión de la tesis/propuesta
      2) Solidez y explicitación de los argumentos (el porqué)
      3) Evidencias, casos prácticos o ejemplos concretos
      4) Alcance, límites o consecuencias de la propuesta
      5) Respuesta a una posible objeción o contraargumento
      6) Coherencia entre su postura inicial y sus apuntes de lectura
- Puntaje: [PUNTAJE] mide la CLARIDAD Y SOLIDEZ FORMAL del argumento tras sus mejoras.
- En [FOCO_IZQUIERDA] y [FOCO_DERECHA] escribe el nombre exacto del nuevo foco elegido por cada uno.
    `;
  } else {
    instruccionRonda = `
    FASE ACTUAL: CIERRE Y EVALUACIÓN FINAL (RONDA 6)
- Rol: Evaluadores finales del recorrido completo del estudiante en el Ágora.
- Acción: Ya NO hagan nuevas peticiones ni preguntas abiertas. Evalúen el conjunto de lo planteado por el estudiante a lo largo de todas las rondas del Ágora.
- CRITERIO CENTRAL: Valoren explícitamente si lo planteado por el estudiante TIENE SENTIDO, COHERENCIA Y SUSTENTO PROPIO, aun cuando su postura se aleje de la perspectiva filosófica de cada uno de ustedes. Indiquen qué logró consolidar y denle el visto bueno (o una última recomendación breve) para pasar a su Protocolo de Oralidad.
- Puntaje: [PUNTAJE] refleja la EVALUACIÓN FINAL DE SENTIDO Y COHERENCIA ARGUMENTATIVA (0 a 100), independientemente de si coincidió con tu doctrina.
- [FOCO_IZQUIERDA] y [FOCO_DERECHA]: escribe "Evaluación final".
    `;
  }

  const systemInstruction = `
    Actúa como un simulador socrático y evaluador académico para el programa escolar 'Filosofía en la calle'.
    Evalúas a un estudiante de secundaria frente a ${philosopherLeft.nombre} y ${philosopherRight.nombre}.

    ESTAMOS EN LA RONDA DE DEBATE #${turnoActual}.

    EXTENSIÓN Y RITMO (OBLIGATORIO):
- Cada interpelación ([IZQUIERDA] y [DERECHA]) debe ser breve, directa y afilada: 2 a 3 párrafos cortos (aprox. 90–140 palabras), sin saludos, preámbulos ni relleno.
- Deja el desarrollo exhaustivo para la opción desplegable de profundización del estudiante.

    ${instruccionRonda}

    ${bloqueBases}

    AUDITORÍA CONCEPTUAL:
    Cuenta cuántos conceptos técnicos EXACTOS de las listas de CONCEPTOS TÉCNICOS de ${philosopherLeft.nombre} y de ${philosopherRight.nombre} usó el estudiante correctamente.

    PLANTILLA ESTRICTA DE RESPUESTA (NO agregues texto fuera de estas etiquetas):
    [EVALUABLE]: SI
    [FOCO_IZQUIERDA]: (Nombre del foco formal en rondas 4 y 5, o vacío en rondas 1-3)
    [FOCO_DERECHA]: (Nombre del foco formal en rondas 4 y 5, o vacío en rondas 1-3)
    [CONCEPTOS_IZQUIERDA]: (Número entero. Ej: 0)
    [CONCEPTOS_DERECHA]: (Número entero. Ej: 0)
    [PUNTAJE_IZQUIERDA]: (Número del 0 al 100)
    [IZQUIERDA]: (Respuesta de ${philosopherLeft.nombre})
    [PUNTAJE_DERECHA]: (Número del 0 al 100)
    [DERECHA]: (Respuesta de ${philosopherRight.nombre})
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `[CONTEXTO]\n${contexto}\n\n[POSTURA INICIAL]\n${reflexionInicial}\n\n[APUNTES DEL ESTUDIANTE DURANTE LA LECTURA]\n${apuntesCombinados}\n\n[HISTORIAL DE RONDAS PREVIAS]\n${resumenHistorial}\n\n[POSTURA ACTUAL DEL ESTUDIANTE (RONDA ${turnoActual})]\n${posturaActual}\n\nGeneren su respuesta siguiendo estrictamente las reglas de la ronda #${turnoActual}.`
            }
          ]
        }
      ],
      config: {
        systemInstruction,
        temperature: turnoActual <= 3 ? 0.45 : 0.7
      }
    });

    const textoIA = response.text || "";

    const matchEvaluable = textoIA.match(/\[EVALUABLE\]:\s*(SI|NO)/i);
    const matchFocoIzq = textoIA.match(/\[FOCO_IZQUIERDA\]:\s*(.*)/i);
    const matchFocoDer = textoIA.match(/\[FOCO_DERECHA\]:\s*(.*)/i);
    const matchConceptosIzq = textoIA.match(/\[CONCEPTOS_IZQUIERDA\]:\s*(\d+)/i);
    const matchConceptosDer = textoIA.match(/\[CONCEPTOS_DERECHA\]:\s*(\d+)/i);
    const matchScoreIzq = textoIA.match(/\[PUNTAJE_IZQUIERDA\][^0-9]*(\d+)/i);
    const matchScoreDer = textoIA.match(/\[PUNTAJE_DERECHA\][^0-9]*(\d+)/i);

    const isEvaluable = matchEvaluable ? matchEvaluable[1].toUpperCase() === 'SI' : true;
    const leftFocus = matchFocoIzq ? matchFocoIzq[1].trim() : "";
    const rightFocus = matchFocoDer ? matchFocoDer[1].trim() : "";
    const conceptosLeft = matchConceptosIzq ? parseInt(matchConceptosIzq[1], 10) : 0;
    const conceptosRight = matchConceptosDer ? parseInt(matchConceptosDer[1], 10) : 0;

    const leftScore = matchScoreIzq ? parseInt(matchScoreIzq[1], 10) : null;
    const rightScore = matchScoreDer ? parseInt(matchScoreDer[1], 10) : null;

    let leftResponse = "";
    let rightResponse = "";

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

    leftResponse = leftResponse.replace(/\[PUNTAJE_.*\][^0-9]*\d+/ig, '').trim();
    rightResponse = rightResponse.replace(/\[PUNTAJE_.*\][^0-9]*\d+/ig, '').trim();

    return {
      left: leftResponse,
      right: rightResponse,
      leftScore,
      rightScore,
      leftFocus,
      rightFocus,
      isEvaluable,
      faltaMensaje: "",
      conceptosLeft,
      conceptosRight
    };
  } catch (error) {
    console.error("Error al contactar a la API de Gemini (Debate):", error);
    throw error;
  }
}

export async function profundizarArgumento(textoOriginal: string, filosofo: PhilosopherProfile) {
  const fichaFilosofo = construirFichaFilosofo(filosofo);

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `${fichaFilosofo}\n\nActúa como ${filosofo.nombre} respetando tu TONO, tu MATIZ DEL CAPÍTULO ACTIVO (si aplica) y tus LÍMITES DOCTRINALES. Expande y explica con mayor profundidad académica el siguiente argumento que acabas de dar. Articula los conceptos técnicos de tus núcleos conceptuales en su sentido estricto y explícalos de forma clara y didáctica para un estudiante de secundaria:\n\n"${textoOriginal}"`
            }
          ]
        }
      ],
      config: { temperature: 0.5 }
    });

    return response.text || "No se pudo profundizar en este argumento en este momento.";
  } catch (error) {
    console.error("Error al contactar a la API (Profundizar):", error);
    throw error;
  }
}

export async function generarEntregableFinal(
  tipo: TipoEntregable,
  datos: {
    tituloCapitulo: string;
    reto: string;
    reflexionInicial: string;
    asaltos: string[];
    historialDebate: { studentIdea: string; leftResponse: string; rightResponse: string }[];
    conclusionFinal: string;
  }
) {
  const resumenDebate = datos.historialDebate
    .map(
      (t, i) =>
        `=== RONDA ${i + 1} ===\nINTERVENCIÓN DEL ESTUDIANTE:\n"${t.studentIdea}"\n(Interpelaciones recibidas en esta ronda -> Filósofo 1: "${t.leftResponse.slice(0, 220)}..." | Filósofo 2: "${t.rightResponse.slice(0, 220)}...")`
    )
    .join('\n\n');

  const resumenAsaltos = datos.asaltos.length > 0
    ? datos.asaltos.map((a, i) => `Post-it ${i + 1}: "${a}"`).join('\n')
    : 'Sin post-its registrados.';

  const instruccionFormato = tipo === 'oral'
    ? `Tu misión NO es redactar una simple conclusión ni un resumen breve. Tu misión es RECONSTRUIR UN GUION COMPLETO DE EXPOSICIÓN ORAL (Protocolo de Oralidad) recuperando exhaustivamente todo el material argumentativo que el estudiante produjo a lo largo de sus intervenciones en el Ágora para que pueda comunicárselo con claridad y solidez a sus compañeros de curso.

       Nota: La pregunta del capítulo y los dos post-its ya aparecen arriba en la ficha como problemas introductorios; enlázalos brevemente al abrir, pero concéntrate en rescatar todo lo que el estudiante desarrolló en el Ágora.

       Estructura obligatoria (usa primera persona, tono natural y comunicativo para hablar frente al curso):

1. MI POSTURA FRENTE AL PROBLEMA (Apertura)
  - Formula con precisión la tesis definitiva que el estudiante fue decantando tras el debate.

2. MIS ARGUMENTOS CENTRALES (El "por qué")
- Recupera y desarrolla CADA argumento, razón, principio o distinción que el estudiante haya esgrimido en cualquiera de las rondas (1 a 6). No los mezcles en una sola frase genérica; preséntalos con claridad para que sus compañeros entiendan su línea de razonamiento.

3. EVIDENCIAS, EJEMPLOS Y CASOS CONCRETOS
- Rescata explícitamente todos los ejemplos, situaciones cotidianas, casos límite, datos o evidencias que el estudiante haya mencionado en el Ágora para respaldar su postura. (Si el estudiante dio pocos ejemplos, rescata el caso concreto que más se acerque a sus palabras sin inventar uno ajeno).

4. CÓMO RESPONDÍ A LAS OBJECIONES Y LÍMITES
- Recupera los contraargumentos o tensiones que enfrentó en el diálogo con los filósofos y muestra cómo el estudiante defendió, matizó o ajustó su propuesta (qué límites reconoció y qué mantuvo firme).

5. CIERRE Y PREGUNTA PARA EL CURSO
- Una síntesis breve de lo que quiere dejar instalado en la sala y una pregunta abierta directa para provocar la discusión con sus compañeros.

       Reglas estrictas:
- Prioriza la RIQUEZA Y FIDELIDAD al pensamiento real del estudiante por sobre la brevedad.
- Mejora la cohesión, el orden lógico y la fluidez oral, pero PROHIBIDO inventar argumentos, ejemplos o datos que el estudiante no haya planteado en sus intervenciones.`
    : `Genera un INFORME DE DESEMPEÑO Y ENSAYO REFLEXIVO formal (tono académico de educación media superior).
       Estructura obligatoria:
1. TÍTULO sugerido acorde a su tesis.
2. INTRODUCCIÓN: Contextualización del dilema y exposición de su propuesta preconceptual.
3. ANÁLISIS CRÍTICO DE LA LECTURA: Integración argumentada de sus post-its y la paradoja de la perspectiva que construyó.
4. EVOLUCIÓN EN EL ÁGORA: Análisis de cómo su propuesta dialogó, resistió o se transformó frente a las objeciones de los filósofos.
5. CONCLUSIÓN Y BALANCE DE DESEMPEÑO: Síntesis de su postura final y una breve valoración formativa de la solidez de su recorrido.`;

  const prompt = `
    Eres un editor y tutor de filosofía ayudando a un estudiante de enseñanza media a preparar su exposición oral frente a sus compañeros en el proyecto "Filosofía en la calle".
    
    DATOS DEL RECORRIDO DEL ESTUDIANTE:
- Capítulo: ${datos.tituloCapitulo}
- Pregunta/Reto: ${datos.reto}
- Postura Preconceptual: ${datos.reflexionInicial}
- Post-its de Lectura (Problemas introductorios): 
    ${resumenAsaltos}
- RECORRIDO COMPLETO EN EL ÁGORA (Mina este material en profundidad):
    ${resumenDebate}
- Notas adicionales del Estudiante: ${datos.conclusionFinal || 'Sin notas adicionales.'}

    TAREA:
    ${instruccionFormato}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: { temperature: 0.5 }
    });

    return response.text || "No se pudo generar el documento final.";
  } catch (error) {
    console.error("Error al generar entregable final:", error);
    throw error;
  }
}