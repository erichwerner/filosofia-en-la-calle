import { GoogleGenAI } from '@google/genai';

export interface CriterioEvaluacion {
  id: 'responde' | 'argumenta' | 'evidencia' | 'sintaxis';
  label: string;
  puntaje: number; // 0-25
  comentario: string;
}

export interface EvaluacionPreconceptual {
  porcentajeOptimo: number; // 0-100
  criterios: CriterioEvaluacion[];
  consejos: string[];
  origen: 'ia' | 'local';
}

const MODELO_GEMINI = 'gemini-2.5-flash';

function evaluarLocal(respuesta: string): EvaluacionPreconceptual {
  const texto = respuesta.trim();
  const palabras = texto.split(/\s+/).filter(Boolean).length;
  const oraciones = texto.split(/[.!?]+/).filter((s) => s.trim().length > 0).length;

  const responde = Math.min(25, palabras >= 12 ? 20 : palabras >= 5 ? 12 : 5);
  const argumenta = Math.min(
    25,
    /(porque|ya que|debido|por ello|implica|supone|razón)/i.test(texto) ? 20 : 10
  );
  const evidencia = Math.min(
    25,
    /(ejemplo|caso|calle|noticia|película|serie|cotidian|experiencia|cuando)/i.test(texto)
      ? 20
      : 8
  );
  const sintaxis = Math.min(
    25,
    oraciones >= 2 && !/\s{2,}/.test(texto) ? 21 : oraciones === 1 ? 14 : 8
  );

  const total = responde + argumenta + evidencia + sintaxis;
  const consejos: string[] = [];

  if (responde < 18) consejos.push('Deja explícita tu postura o respuesta directa en la primera oración.');
  if (argumenta < 18) consejos.push('Conecta tu postura con un "porque" o razón conceptual clara.');
  if (evidencia < 18) consejos.push('Suma un ejemplo concreto de la calle, tu entorno o la cultura.');
  if (sintaxis < 18) consejos.push('Divide en 2 o 3 oraciones bien puntuadas para mejorar el ritmo.');
  if (consejos.length === 0) {
    consejos.push('Buena base: intenta precisar aún más los conceptos filosóficos en juego.');
  }

  return {
    porcentajeOptimo: total,
    origen: 'local',
    consejos,
    criterios: [
      {
        id: 'responde',
        label: 'Responde la pregunta',
        puntaje: responde,
        comentario: 'Evaluación base sin conexión IA.'
      },
      {
        id: 'argumenta',
        label: 'Argumenta la respuesta',
        puntaje: argumenta,
        comentario: 'Busca conectores causales explícitos.'
      },
      {
        id: 'evidencia',
        label: 'Evidencia y ejemplos',
        puntaje: evidencia,
        comentario: 'Incorpora un caso observable.'
      },
      {
        id: 'sintaxis',
        label: 'Sintaxis adecuada',
        puntaje: sintaxis,
        comentario: 'Revisa puntuación y extensión de frases.'
      }
    ]
  };
}

export async function evaluarRespuestaPreconceptual(params: {
  tituloCapitulo: string;
  desafio: string;
  respuesta: string;
}): Promise<EvaluacionPreconceptual> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
  if (!apiKey) {
    return evaluarLocal(params.respuesta);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = `Eres un tutor de filosofía para 3° y 4° medio (Chile). Evalúa de forma formativa y breve la respuesta preconceptual de un estudiante.

Capítulo: ${params.tituloCapitulo}
Pregunta / desafío: ${params.desafio}
Respuesta del estudiante: """${params.respuesta.trim()}"""

Puntúa cada criterio de 0 a 25 (suma total = porcentajeOptimo de 0 a 100):
1. responde: Responde directamente la pregunta.
2. argumenta: Argumenta su respuesta con razones.
3. evidencia: Muestra evidencia o ejemplos concretos que apoyan su posición.
4. sintaxis: Sintaxis adecuada, puntuación y claridad.

Devuelve SOLO JSON válido con esta forma:
{
  "porcentajeOptimo": number,
  "criterios": [
    { "id": "responde", "label": "Responde la pregunta", "puntaje": number, "comentario": "string" },
    { "id": "argumenta", "label": "Argumenta la respuesta", "puntaje": number, "comentario": "string" },
    { "id": "evidencia", "label": "Evidencia y ejemplos", "puntaje": number, "comentario": "string" },
    { "id": "sintaxis", "label": "Sintaxis adecuada", "puntaje": number, "comentario": "string" }
  ],
  "consejos": ["string", "string"]
}`;

    const res = await ai.models.generateContent({
      model: MODELO_GEMINI,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.3
      }
    });

    const rawText = res.text ?? '';
    const parsed = JSON.parse(rawText) as Partial<EvaluacionPreconceptual>;

    if (
      typeof parsed.porcentajeOptimo !== 'number' ||
      !Array.isArray(parsed.criterios) ||
      parsed.criterios.length !== 4
    ) {
      return evaluarLocal(params.respuesta);
    }

    const porcentaje = Math.max(0, Math.min(100, Math.round(parsed.porcentajeOptimo)));
    const criteriosNormalizados: CriterioEvaluacion[] = parsed.criterios.map((c) => ({
      id: c.id,
      label: c.label,
      puntaje: Math.max(0, Math.min(25, Math.round(c.puntaje))),
      comentario: String(c.comentario || '')
    }));

    return {
      porcentajeOptimo: porcentaje,
      criterios: criteriosNormalizados,
      consejos: Array.isArray(parsed.consejos) ? parsed.consejos.slice(0, 4).map(String) : [],
      origen: 'ia'
    };
  } catch {
    return evaluarLocal(params.respuesta);
  }
}