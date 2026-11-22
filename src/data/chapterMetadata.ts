import type { TerminoGlosario } from './types';

// Importa los 28 glosarios
import { capitulo1 } from './capitulos/capitulo1';
import { capitulo2 } from './capitulos/capitulo2';
import { capitulo3 } from './capitulos/capitulo3';
import { capitulo4 } from './capitulos/capitulo4';
import { capitulo5 } from './capitulos/capitulo5';
import { capitulo6 } from './capitulos/capitulo6';
import { capitulo7 } from './capitulos/capitulo7';
import { capitulo8 } from './capitulos/capitulo8';
import { capitulo9 } from './capitulos/capitulo9';
import { capitulo10 } from './capitulos/capitulo10';
import { capitulo11 } from './capitulos/capitulo11';
import { capitulo12 } from './capitulos/capitulo12';
import { capitulo13 } from './capitulos/capitulo13';
import { capitulo14 } from './capitulos/capitulo14';
import { capitulo15 } from './capitulos/capitulo15';
import { capitulo16 } from './capitulos/capitulo16';
import { capitulo17 } from './capitulos/capitulo17';
import { capitulo18 } from './capitulos/capitulo18';
import { capitulo19 } from './capitulos/capitulo19';
import { capitulo20 } from './capitulos/capitulo20';
import { capitulo21 } from './capitulos/capitulo21';
import { capitulo22 } from './capitulos/capitulo22';
import { capitulo23 } from './capitulos/capitulo23';
import { capitulo24 } from './capitulos/capitulo24';
import { capitulo25 } from './capitulos/capitulo25';
import { capitulo26 } from './capitulos/capitulo26';
import { capitulo27 } from './capitulos/capitulo27';
import { capitulo28 } from './capitulos/capitulo28';

export const CHAPTER_METADATA: Record<string, { asalto1: string, asalto2: string, glosario: TerminoGlosario[] }> = {
  'cap-1': {
    asalto1: "Kant te exige decir la verdad siempre, incluso si un asesino (como Hans Landa o Jack Torrance) está en la puerta. ¿Te parece una exigencia inhumana? Menciona alguna película, serie o situación de tu vida donde alguien haya mentido para proteger a un ser querido y defiende por qué crees que hicieron lo correcto (o lo incorrecto).",
    asalto2: "Acabas de leer sobre el 'cálculo de la felicidad' de Bentham (mentir para evitar sufrimiento). Aterricemos esto a tu celular y tus redes sociales: ¿Has visto o practicado alguna vez la 'mentira piadosa' en tus chats, historias o grupo de amigos solo para evitar un drama mayor? Cuéntalo brevemente sin dar nombres reales.",
    glosario: capitulo1
  },
  'cap-2': {
    asalto1: "Tomás de Aquino y Thoreau defienden la desobediencia civil ante lo injusto. Piensa en alguna norma de tu casa o instituto que consideres profundamente irracional. ¿Te has rebelado alguna vez contra ella 'por conciencia' o has obedecido ciegamente por miedo al castigo?",
    asalto2: "Hobbes dice que sin una autoridad fuerte, el ser humano es un lobo y viviríamos en un estado de terror como en 'La Purga'. ¿Estarías dispuesto a ceder gran parte de tu libertad y privacidad (ej. que el Estado lea tus mensajes) a cambio de seguridad absoluta?",
    glosario: capitulo2
  },
  'cap-3': {
    asalto1: "Mill defiende que tu libertad es absoluta mientras no dañes a otros (principio de daño). ¿Alguna vez alguien, como una pareja o familiar, ha invadido tu privacidad justificándolo con un 'es por tu bien' o 'porque te quiero'?",
    asalto2: "Lévinas explica que el impulso de controlar al 'otro' nace de la incapacidad de aceptar su diferencia. ¿Has notado en tu entorno cómo intentamos 'asimilar' a las personas para que encajen en nuestro mundo, en lugar de dejarlas ser y 'acariciar' su diferencia?",
    glosario: capitulo3
  },
  'cap-4': {
    asalto1: "Hannah Arendt afirma que el mal extremo nace de la 'banalidad' de no pensar. ¿Has presenciado en tu instituto cómo el grupo sigue pasivamente una injusticia o un acoso escolar simplemente por 'obedecer' a la masa y no reflexionar?",
    asalto2: "Rousseau creía que nacemos buenos y la sociedad nos corrompe, mientras Maquiavelo pensaba que somos egoístas por naturaleza. Viendo las dinámicas de las redes sociales hoy, ¿cuál de los dos filósofos crees que tiene más razón?",
    glosario: capitulo4
  },
  'cap-5': {
    asalto1: "Los sofistas como Trasímaco defienden que las normas solo benefician al poderoso y que copiar (hacer trampa sin ser pillado) es de sabios. ¿Conoces algún caso en nuestra sociedad donde se premie y admire al 'tramposo' que tiene éxito?",
    asalto2: "Sócrates creía que hacer trampa es corromper tu propia alma por ignorancia. Piensa en la última vez que hiciste una pequeña trampa. ¿Sentiste que estabas dañando tu 'yo ideal' o consideraste que el fin justificaba los medios?",
    glosario: capitulo5
  },
  'cap-6': {
    asalto1: "Camus dice que, al igual que Sísifo, todos empujamos una roca absurda todos los días. ¿Cuál es esa 'roca' (rutina, presión, expectativa) en tu vida actual, y cómo podrías imaginarte feliz empujándola?",
    asalto2: "Cioran afirmaba que el insomnio nos arranca de la inconsciencia y nos obliga a enfrentarnos lúcidamente a la vida. ¿Qué miedos, dudas existenciales o reflexiones te asaltan cuando estás a oscuras y no puedes dormir?",
    glosario: capitulo6
  },
  'cap-7': {
    asalto1: "Pascal planteó la fe como una apuesta de casino donde no pierdes nada si te equivocas. ¿Sientes que en tu vida diaria tomas decisiones basándote en un cálculo pragmático de beneficios o te mueves por pasiones más irracionales?",
    asalto2: "Frente al 'salto al vacío' de la fe de Kierkegaard, Dawkins y Sagan exigen pruebas científicas (el kit de detección de estupideces). ¿En qué aspecto de tu vida has decidido confiar ciegamente sin pedir pruebas?",
    glosario: capitulo7
  },
  'cap-8': {
    asalto1: "Epicuro diferencia entre placeres dinámicos (satisfacer un impulso) y estáticos (la ausencia de dolor). ¿Alguna vez has sido esclavo de un placer inmediato (videojuegos, comida, redes) que terminó robándote la tranquilidad (placer estático)?",
    asalto2: "Escohotado defiende la 'ebriedad sobria', que consiste en conocer y dominar el disfrute sin perder el juicio. ¿Crees que en tu generación es posible salir de fiesta manteniendo la razón, o el objetivo es siempre perder el control?",
    glosario: capitulo8
  },
  'cap-9': {
    asalto1: "Diógenes y los cínicos buscaban destruir la hipocresía social a base de provocación y desvergüenza. ¿Cuál es la convención social o 'moda' de tu instituto que te parece más absurda, pero que todos siguen como borregos?",
    asalto2: "Foucault explica que lo 'normal' no es natural, sino una imposición del poder para controlarnos. ¿Qué comportamiento que hoy consideramos 'normal' o 'delito' crees que dentro de 100 años se estudiará como una imposición absurda?",
    glosario: capitulo9
  },
  'cap-10': {
    asalto1: "Sartre afirma que estamos 'condenados a ser libres' y que la angustia nace de saber que nadie puede elegir por nosotros. ¿Qué decisión futura (estudios, relaciones) te está generando angustia ahora mismo porque sabes que elegir es renunciar?",
    asalto2: "Spinoza defiende que la libertad es una ilusión y que actuamos determinados por causas biológicas y sociales (como en Matrix). ¿Has sentido alguna vez que tus gustos o tus elecciones no son tuyos, sino programados por tu entorno?",
    glosario: capitulo10
  },
  'cap-11': {
    asalto1: "Boecio aprendió en prisión que es absurdo confiar la felicidad a la Rueda de la Fortuna (éxito, belleza, dinero). Piensa en un momento en que la suerte te dio un revés inesperado. ¿En qué cosas que dependían solo de ti encontraste refugio?",
    asalto2: "Schopenhauer cree que vivir es sufrir por un deseo insaciable, mientras Leibniz cree que este es el mejor mundo posible y el fracaso es un aprendizaje necesario. ¿Con cuál de los dos te identificas más frente a tus propios tropiezos?",
    glosario: capitulo11
  },
  'cap-12': {
    asalto1: "Lyotard habla de la muerte de los 'grandes relatos' que aplastaron otras voces. Piensa en tus libros de texto o en el cine comercial. ¿Qué minoría o grupo humano crees que ha sido silenciado en la historia que te han contado?",
    asalto2: "Hegel y Fukuyama creen en un progreso histórico hacia la libertad definitiva. Viendo las noticias internacionales de hoy en tu móvil, ¿sientes que la humanidad progresa hacia un 'final feliz' o que estamos condenados a repetir errores?",
    glosario: capitulo12
  },
  'cap-13': {
    asalto1: "El estoicismo de Marco Aurelio recomienda controlar las pasiones y dejar ir lo que no depende de nosotros. Cuando una relación (de pareja o amistad) se rompe, ¿qué es lo que más te cuesta aceptar y 'soltar'?",
    asalto2: "Nietzsche logró transmutar el inmenso dolor de un desengaño amoroso en su obra más grande (Zaratustra). ¿Alguna vez has usado una decepción o un fracaso como 'combustible' creativo o energía para mejorarte a ti mismo?",
    glosario: capitulo13
  },
  'cap-14': {
    asalto1: "Epicteto dice: 'Nunca digas que has perdido algo, di que lo has devuelto'. ¿Hay alguna persona, habilidad u objeto material en tu vida con el que sientas un apego tan fuerte que te aterre la idea de tener que 'devolverlo' a la naturaleza?",
    asalto2: "La Segunda Noble Verdad del budismo enseña que el origen del sufrimiento es el apego. Describe alguna situación reciente donde tu propia necesidad de controlar a los demás o de aferrarte a una ilusión te haya generado un dolor evitable.",
    glosario: capitulo14
  },
  'cap-15': {
    asalto1: "Epicuro argumenta que 'cuando tú eres, la muerte no es, y cuando la muerte es, tú no eres'. ¿Te tranquiliza lógicamente pensar que la muerte es solo la ausencia total de dolor, o te aterra precisamente esa nada absoluta?",
    asalto2: "Heidegger afirma que vivir de espaldas a la muerte nos hace vivir de forma 'inauténtica', preocupándonos por cosas superficiales. ¿Qué objetos o problemas diarios dejarían de importarte si fueras plenamente consciente de tu finitud hoy?",
    glosario: capitulo15
  },
  'cap-16': {
    asalto1: "Thoreau huyó de la ciudad porque descubrió que no pagamos las cosas con dinero, sino con el tiempo de vida que gastamos para ganarlo. ¿Qué objeto tecnológico sientes que te 'posee a ti' más de lo que tú lo posees a él?",
    asalto2: "Aristóteles defiende que la pobreza es un mal que impide desarrollar virtudes, apostando por la clase media y el término medio. Para ti, ¿cuál es el mínimo material o la riqueza exacta que necesitas para ser verdaderamente libre?",
    glosario: capitulo16
  },
  'cap-17': {
    asalto1: "La Escuela de Fráncfort critica que la 'industria cultural' nos crea necesidades artificiales para hacernos consumidores alienados. ¿Alguna vez la publicidad de las redes sociales te ha hecho sentir profundamente infeliz por algo que no tienes?",
    asalto2: "Aristóteles entiende la felicidad no como euforia pasajera, sino como el entrenamiento en virtudes (templanza, valentía, paciencia, magnanimidad). ¿Cuál de estas 'virtudes' sientes que te falta entrenar más en tu gimnasio mental del día a día?",
    glosario: capitulo17
  },
  'cap-18': {
    asalto1: "Descartes llegó al 'cogito ergo sum' tras dudar de todo, incluso de la realidad misma (como en Origen o Matrix). Si descubrieras que tu vida es una simulación, ¿qué sentimiento o pensamiento tuyo seguiría siendo indudablemente real?",
    asalto2: "Carl Sagan propone un 'kit de detección de estupideces' para no ser manipulados. Analiza la última 'fake news', teoría conspirativa o chisme falso que llegó a tus grupos de WhatsApp. ¿Cómo pudiste detectar que era una manipulación?",
    glosario: capitulo18
  },
  'cap-19': {
    asalto1: "Simone Weil afirmaba que los partidos políticos fomentan el fanatismo ciego y el odio, como si fueran hinchadas de fútbol. ¿Has sentido este clima de hostilidad irracional y polarización al hablar de política o ideales en tu entorno?",
    asalto2: "Platón cree que la democracia es la tiranía de una mayoría ignorante y prefiere el gobierno de expertos. Russell la defiende porque es el único sistema que protege a las minorías. ¿Con quién estás de acuerdo y por qué?",
    glosario: capitulo19
  },
  'cap-20': {
    asalto1: "Simone de Beauvoir afirmó que 'no se nace mujer, se llega a serlo', criticando cómo los cuentos y la cultura moldean la sumisión. Analiza una serie, película o juguete de tu infancia. ¿Qué roles de género te estaba adoctrinando?",
    asalto2: "Frente al feminismo de Beauvoir, Ortega y Gasset criticó la 'tiranía de la igualdad' y defendió la complementariedad de esencias distintas (masculina y femenina). ¿Crees que hay diferencias naturales que preservar, o el género es 100% cultural?",
    glosario: capitulo20
  },
  'cap-21': {
    asalto1: "El mito platónico del Andrógino (las medias naranjas) nos dice que el amor es buscar la completud. ¿Crees que este mito genera una presión social tóxica que nos hace sentir 'incompletos' o fracasados si elegimos estar solteros?",
    asalto2: "Schopenhauer destruye el romanticismo afirmando que el amor es solo una trampa biológica para perpetuar la especie humana. ¿Qué porcentaje del amor moderno crees que es instinto animal disfrazado y qué porcentaje es verdadera conexión libre?",
    glosario: capitulo21
  },
  'cap-22': {
    asalto1: "Proudhon decía que 'la propiedad es un robo' cuando implica explotación, y Marx criticaba la privatización de bienes comunes. Cuando descargas o consumes películas/música pirata, ¿sientes que recuperas algo común o que robas?",
    asalto2: "Locke fundamenta el derecho a la propiedad en el esfuerzo personal (tu trabajo añade valor a las cosas). Pensando en los trabajadores precarizados o repartidores de apps, ¿crees que el sistema actual recompensa justamente el esfuerzo y el trabajo?",
    glosario: capitulo22
  },
  'cap-23': {
    asalto1: "Locke y Russell advierten que las palabras remiten a experiencias privadas. Cuando tú dices 'te quiero' y alguien responde 'yo también', ¿has sentido alguna vez la frustración o el abismo de no saber si están sintiendo lo mismo que tú?",
    asalto2: "Wittgenstein concluyó que 'el significado es el uso' y que el lenguaje es un juego. En el mundo de las redes sociales, el flirteo o los chats grupales, ¿cuáles son los 'juegos de lenguaje' más manipuladores o irónicos que sueles utilizar?",
    glosario: capitulo23
  },
  'cap-24': {
    asalto1: "Julián Marías argumenta que un feto no es un 'qué' sino un 'quién' en desarrollo. Dejando a un lado cualquier creencia religiosa, desde un punto de vista racional o biológico, ¿dónde trazarías tú la línea en la que se empieza a ser 'persona'?",
    asalto2: "El experimento del cantante de Judith J. Thomson defiende que el derecho a la vida del feto no anula el derecho a la autonomía del cuerpo de la madre. Si fueras el secuestrado conectado al cantante, ¿lo desconectarías justificando tu libertad?",
    glosario: capitulo24
  },
  'cap-25': {
    asalto1: "Gorgias defendía que el arte es simplemente lo que entretiene y emociona, logrando 'engañar' maravillosamente al público. ¿Cuál es ese 'placer culpable' musical o cinematográfico que consumes sabiendo que no es alta cultura, pero te fascina?",
    asalto2: "Theodor Adorno critica la 'industria cultural' por crear arte estandarizado (como OT o la música comercial) para adoctrinarnos y evitar que pensemos. ¿Sientes que la música masiva actual fomenta el pensamiento crítico o promueve el rebaño?",
    glosario: capitulo25
  },
  'cap-26': {
    asalto1: "Ayn Rand repudia la discriminación positiva y el altruismo forzado, defendiendo el egoísmo racional y el mérito. ¿Has sentido alguna vez en el sistema escolar que por intentar ayudar al que menos rinde, se desmotiva y frena al que más se esfuerza?",
    asalto2: "Rawls propone el 'velo de la ignorancia': organizar la sociedad sin saber tu inteligencia, salud o riqueza futura. Si estuvieras bajo ese velo, ¿qué ley fundamental crearías en los institutos o en el país para protegerte por si te toca la peor suerte?",
    glosario: capitulo26
  },
  'cap-27': {
    asalto1: "Peter Singer acusa a nuestra sociedad de 'especismo', discriminando a los animales pese a su indudable capacidad de sufrir. Si estuvieras obligado a visitar o trabajar en un matadero industrial, ¿crees que podrías seguir comiendo carne?",
    asalto2: "Tom Regan defiende que los animales tienen 'vida psíquica', mientras Descartes los consideraba biorrobots complejos (como una aspiradora o en Westworld). Viendo el comportamiento de las mascotas, ¿crees que poseen una dignidad moral intrínseca?",
    glosario: capitulo27
  },
  'cap-28': {
    asalto1: "Auguste Comte y los positivistas creen que la tecnociencia jamás debe frenarse. Si la tecnología del episodio 'Arkangel' existiera, ¿le implantarías ese chip a tus hijos para garantizar su seguridad total, o priorizarías su privacidad y libertad?",
    asalto2: "Herbert Marcuse advierte que el capitalismo crea comodidades técnicas para controlarnos silenciosamente. Pensando en tu smartphone, cookies, GPS y apps gratuitas, ¿estás de acuerdo en que hemos vendido nuestra libertad a cambio de entretenimiento?",
    glosario: capitulo28
  }
};