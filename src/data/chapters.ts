import type { ChapterNode } from './types';
import { CHAPTER_METADATA } from './chapterMetadata';

export interface ChapterData extends ChapterNode {
  fullText?: string;
  asalto1?: string;
  asalto2?: string;
}

const RAW_CHAPTER_NODES: ChapterData[] = [


  {
    id: 'cap-1',
    title: 'Capítulo 1: La Pareja',
    challenge: '¿Deberías contárselo todo a tu pareja?',
    context: 'Kant (El Deber Absoluto): El imperativo categórico obliga a decir la verdad. Bentham / Mill (Consecuencialismo): El engaño es útil si evita sufrimiento. Anscombe / Sócrates: Reflexión sobre qué hace a una persona buena.'
  },
  {
    id: 'cap-2',
    title: 'Capítulo 2: La Autoridad',
    challenge: '¿Debes obedecer siempre a la autoridad?',
    context: 'Tomás de Aquino: Leyes contrarias a la razón no obligan. Thoreau: La desobediencia civil ante la injusticia es un deber. Hobbes (El miedo y el Estado): La autoridad evita el caos de la guerra de todos contra todos.'
  },
  {
    id: 'cap-3',
    title: 'Capítulo 3: La Privacidad',
    challenge: '¿Tiene importancia que tu pareja fisgue en tu móvil?',
    context: 'Stuart Mill (Libertad Individual): El principio de daño establece los límites de la intromisión. Lévinas (La Otredad): Controlar es un intento de asimilar y destruir la diferencia del otro.'
  },
  {
    id: 'cap-4',
    title: 'Capítulo 4: El Bullying',
    challenge: '¿Por qué existe el bullying?',
    context: 'Arendt (Banalidad del mal): Renuncia a pensar. Hegel (Amo y esclavo): Búsqueda de reconocimiento mediante dominación. Maquiavelo: Ser humano egoísta. Rousseau: El sistema corrompe la bondad natural.'
  },
  {
    id: 'cap-5',
    title: 'Capítulo 5: Las Trampas',
    challenge: '¿Eres tonto si puedes copiar en un examen y no lo haces?',
    context: 'Sofistas (Trasímaco, Antifonte): Pragmatismo y burla de las normas para beneficio propio. Sócrates / Lledó: La decencia es conocimiento; copiar es corromper el alma por ignorancia.'
  },
  {
    id: 'cap-6',
    title: 'Capítulo 6: El Suicidio',
    challenge: '¿Podría ser el suicidio la solución a alguno de tus problemas?',
    context: 'Camus (El Absurdo): El suicidio niega el problema, la solución es la rebelión heroica (Sísifo). Marcel: Buscar el sentido en el "ser" y en Dios. Cioran: El suicidio como elección final estética, no prematura.'
  },
  {
    id: 'cap-7',
    title: 'Capítulo 7: La Fe',
    challenge: '¿Sirve de algo rezar?',
    context: 'Anselmo / Tomás de Aquino: Demostraciones racionales de Dios. Pascal: La apuesta conveniente. Russell / Dawkins: Dios como espejismo irracional. Kierkegaard: Salto al vacío. Zambrano: Razón poética.'
  },
  {
    id: 'cap-8',
    title: 'Capítulo 8: Las Drogas',
    challenge: '¿Son malas las drogas?',
    context: 'Aristipo: Búsqueda radical del placer dinámico. Epicuro: El verdadero placer es estático (ausencia de dolor), exige cálculo y moderación. Escohotado: Fármacos y la ebriedad sobria.'
  },
  {
    id: 'cap-9',
    title: 'Capítulo 9: La Normalidad',
    challenge: '¿Qué es mejor, ser un friki o ser normal?',
    context: 'Diógenes / Hiparquía (Cinismo): Rechazo radical a las convenciones sociales en favor de la libertad. Descartes: Adaptación práctica y moderación. Foucault: "Lo normal" como imposición del poder.'
  },
  {
    id: 'cap-10',
    title: 'Capítulo 10: La Elección',
    challenge: '¿Puedes pedirle a alguien que elija por ti?',
    context: 'Kierkegaard / Sartre (Existencialismo): La angustia de la libertad y la imposibilidad de delegar responsabilidades. Platón: Guiarse por sabios. Spinoza: El libre albedrío es una ilusión.'
  },
  {
    id: 'cap-11',
    title: 'Capítulo 11: El Fracaso',
    challenge: '¿Qué vas a hacer si no alcanzas la nota para la carrera que quieres?',
    context: 'Boecio: La rueda incontrolable de la diosa Fortuna. Schopenhauer: El pesimismo radical frente al deseo insaciable. Leibniz: El mejor de los mundos posibles y el mal necesario.'
  },
  {
    id: 'cap-12',
    title: 'Capítulo 12: La Historia',
    challenge: '¿Por qué en tus libros de texto no hay mujeres, homosexuales, inmigrantes...?',
    context: 'Lyotard / Vattimo: Muerte de los grandes relatos y legitimación del poder. Hegel: Una única historia universal dialéctica. Fukuyama: El fin de la historia.'
  },
  {
    id: 'cap-13',
    title: 'Capítulo 13: El Desamor',
    challenge: '¿Cómo se supera una ruptura sentimental?',
    context: 'Marco Aurelio (Estoicismo): Control racional, dominar las pasiones y evitar quejarse de lo incontrolable. Nietzsche: El eterno retorno y transmutar el dolor del desamor en fuerza creativa.'
  },
  {
    id: 'cap-14',
    title: 'Capítulo 14: La Muerte de un Ser Querido',
    challenge: '¿Cómo se afronta la muerte de un ser querido?',
    context: 'Epicteto (Estoicismo): Aceptar lo que no depende de nosotros y vivir sin apegos. Buda: Las Cuatro Nobles Verdades, extinción del sufrimiento mediante el cese del apego.'
  },
  {
    id: 'cap-15',
    title: 'Capítulo 15: El Miedo a Morir',
    challenge: '¿Por qué nos da miedo la muerte?',
    context: 'Epicuro: Es absurdo temerla; donde estamos nosotros no está ella. Heidegger (Existencialismo): Ser-para-la-muerte; la angustia es necesaria para vivir de forma auténtica.'
  },
  {
    id: 'cap-16',
    title: 'Capítulo 16: El Consumismo',
    challenge: '¿Cuánto necesitas comprar para ser feliz?',
    context: 'Thoreau: Vida espartana en la naturaleza, reducir necesidades materiales para ganar tiempo y libertad. Aristóteles: La virtud del término medio, necesidad de riqueza moderada para vivir y hacer el bien.'
  },
 {
    id: 'cap-17',
    title: 'Capítulo 17: La Infelicidad',
    challenge: '¿Por qué hay gente que no es feliz? ¿Podrías llegar a ser uno de ellos?',
    context: 'Escuela de Fráncfort (Adorno, Horkheimer, Marcuse): La razón instrumental del capitalismo y la alienación del consumo. Aristóteles: Desarrollo de virtudes (templanza, valor). Kant: El relativismo del ideal de felicidad.'
  },
  {
    id: 'cap-18',
    title: 'Capítulo 18: La Verdad',
    challenge: '¿Cómo distinguir la información auténtica de la falsa?',
    context: 'Descartes: La duda metódica y el cogito como base racional. Locke y Hume: Empirismo y el criterio de la impresión. Peirce y William James: Pragmatismo. Sagan: Escepticismo moderado y kit de detección de estupideces.'
  },
  {
    id: 'cap-19',
    title: 'Capítulo 19: Las Elecciones',
    challenge: '¿Votarás en las próximas elecciones?',
    context: 'Simone Weil: Crítica a los partidos políticos como fábricas de pasión colectiva y totalitarismo. Gramsci: Odio a los indiferentes y responsabilidad social. Platón: Crítica a la democracia y defensa del gobierno de sabios. Russell: Defensa de la democracia como protección de minorías.'
  },
  {
    id: 'cap-20',
    title: 'Capítulo 20: El Feminismo',
    challenge: '¿Debería un hombre ser feminista?',
    context: 'Simone de Beauvoir: El género como construcción cultural ("no se nace mujer, se llega a serlo") y la necesidad de emancipación. Ortega y Gasset: La complementariedad de los sexos frente al ideal de igualdad idéntica.'
  },
  {
    id: 'cap-21',
    title: 'Capítulo 21: El Amor',
    challenge: '¿Cómo puedes saber si lo que sientes es amor?',
    context: 'Platón / Diotima: El amor como incompletud (mito del andrógino) y escala hacia la Belleza ideal (amor platónico). Schopenhauer: El amor como simple instinto biológico de reproducción (ilusión de la especie). Abelardo y Eloísa: Pasión y desdicha.'
  },
  {
    id: 'cap-22',
    title: 'Capítulo 22: La Propiedad y el Robo',
    challenge: '¿Robar está mal?',
    context: 'Proudhon: La propiedad es un robo como instrumento de explotación. Marx: La privatización de los bienes naturales como el verdadero robo. Locke: El derecho a la propiedad privada fundamentado en el trabajo.'
  },
  {
    id: 'cap-23',
    title: 'Capítulo 23: El Lenguaje y el Amor',
    challenge: '¿Decir «yo también» es lo mismo que decir «te quiero»?',
    context: 'Locke: Las palabras como signos de ideas mentales basadas en la experiencia. Frege: Distinción entre sentido y referencia. Russell: El conocimiento directo y el significado como referente empírico. Wittgenstein: La teoría pictórica del significado y los juegos del lenguaje.'
  },
  {
    id: 'cap-24',
    title: 'Capítulo 24: El Aborto',
    challenge: 'Si te quedases embarazada, ¿abortarías?',
    context: 'Adela Cortina: Normas mínimas para un diálogo racional y ético. Julián Marías: El feto como persona y "alojado" con derecho a la vida. Judith Jarvis Thomson: El derecho sobre el propio cuerpo y los límites de la obligación de gestar (experimento del violinista/cantante).'
  },
 {
    id: 'cap-25',
    title: 'Capítulo 25: El Arte y la Cultura de Masas',
    challenge: '¿Las galas de Operación Triunfo son arte?',
    context: 'Aristóteles: El arte como mímesis (imitación). Gorgias: El arte como entretenimiento y capacidad de producir emociones. Theodor Adorno: Crítica a la industria cultural y la mercantilización del arte de masas.'
  },
  {
    id: 'cap-26',
    title: 'Capítulo 26: La Justicia Social y el Asperger',
    challenge: '¿Es justo que tu compañero con síndrome de Asperger disponga de más tiempo que tú para realizar un examen?',
    context: 'Platón, Aristóteles y Locke: La meritocracia y el mérito personal. Ayn Rand: El objetivismo, el egoísmo racional y rechazo del altruismo/discriminación positiva. John Rawls: El velo de la ignorancia y la crítica a la meritocracia.'
  },
  {
    id: 'cap-27',
    title: 'Capítulo 27: El Vegetarianismo y los Derechos de los Animales',
    challenge: '¿Deberías hacerte vegetariano?',
    context: 'Pitágoras: Vegetarianismo por compasión y purificación espiritual. Peter Singer y Tom Regan: Crítica al especismo, capacidad de sufrir y vida psíquica animal. Descartes y Kant: Los animales como autómatas o seres sin racionalidad ni derechos directos.'
  },
  {
    id: 'cap-28',
    title: 'Capítulo 28: La Tecnología y el Control Parental',
    challenge: '¿Implantarías un control parental en el cerebro de tu hijo?',
    context: 'Auguste Comte: El positivismo y la ciencia como motor absoluto del progreso. Hans Jonas: La ética de la responsabilidad frente al poder destructivo de la tecnociencia. Herbert Marcuse: La técnica como instrumento de dominación y control social en el capitalismo.'
  } // <-- 1. Se cierra el capítulo 28
]; // <-- 2. ¡AQUÍ SE CIERRA LA LISTA RAW_CHAPTER_NODES!

// 3. Y AHORA SÍ, AFUERA DE LA LISTA, VA LA FUNCIÓN MÁGICA:
export const CHAPTER_NODES: ChapterData[] = RAW_CHAPTER_NODES.map(cap => ({
  ...cap,
  asalto1: CHAPTER_METADATA[cap.id]?.asalto1 || "¿Qué te ha llamado la atención de lo que llevas leído? Conéctala con algo que hayas vivido.",
  asalto2: CHAPTER_METADATA[cap.id]?.asalto2 || "Conecta esta lectura con tu realidad cotidiana o reflexiones libres.",
  glosario: CHAPTER_METADATA[cap.id]?.glosario ||[]
 }));

const TEXTOS_CAPITULOS = import.meta.glob<string>('./textos/*.txt', {
  query: '?raw',
  import: 'default'
});

export async function cargarTextoCapitulo(id: string): Promise<string> {
  const loader = TEXTOS_CAPITULOS[`./textos/${id}.txt`];
  if (!loader) return '';
  return loader();
}
