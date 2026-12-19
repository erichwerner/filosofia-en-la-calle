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

export const CHAPTER_METADATA: Record<string, { asalto1: string; asalto2: string; glosario: TerminoGlosario[] }> = {
  'cap-1': {
    asalto1: "Paradoja de Kant: Si cumplir el deber de decir siempre la verdad busca respetar la dignidad humana, imagina una situación cotidiana donde ser 100% honesto sin excepciones termine destruyendo a alguien o produciendo un daño peor que la mentira. ¿Qué pasaría?",
    asalto2: "Paradoja de Bentham y Mill: Si mentir es correcto cuando aumenta la felicidad y evita el dolor, imagina qué ocurriría si todos en una pareja o grupo de amigos aplicaran esa regla cada vez que algo incomoda. ¿En qué momento buscar la felicidad terminaría destruyendo la confianza?",
    glosario: capitulo1
  },
  'cap-2': {
    asalto1: "Paradoja de Tomás de Aquino y Thoreau: Si cada persona tiene el deber de desobedecer toda norma que su conciencia considere injusta, imagina una situación real donde alguien use esa misma regla para justificar un abuso o romper la convivencia. ¿Cómo evitar ese caos?",
    asalto2: "Paradoja de Hobbes: Si obedecemos a una autoridad absoluta para escapar del miedo y la violencia, imagina qué sucede cuando es la propia autoridad la que se vuelve peligrosa o abusiva. ¿No termina la solución creando el mismo terror que quería evitar?",
    glosario: capitulo2
  },
  'cap-3': {
    asalto1: "Paradoja de Stuart Mill: Si tu libertad es absoluta mientras no dañes a otros, imagina una situación en una relación donde alguien haga algo completamente 'privado' en su móvil que no daña físicamente a nadie, pero que destruye emocionalmente a su pareja. ¿Dónde falla el principio de daño?",
    asalto2: "Paradoja de Lévinas: Si para respetar al 'otro' debemos mantener siempre distancia y nunca intentar comprenderlo ni amoldarlo, imagina una relación de pareja donde nadie cede ni se adapta al otro. ¿Es posible convivir sin perder algo de esa distancia?",
    glosario: capitulo3
  },
  'cap-4': {
    asalto1: "Paradoja de Arendt y Hegel: Si el acoso ocurre porque la gente deja de pensar (Arendt) o porque toda relación humana es una lucha de poder (Hegel), imagina una situación en tu colegio donde obligar a todos a 'pensar' o 'reconocerse' no frene el acoso, sino que lo haga más sutil. ¿Por qué ocurriría eso?",
    asalto2: "Paradoja de Maquiavelo y Rousseau: Si somos egoístas por naturaleza (Maquiavelo), ¿cómo explicarías un acto de solidaridad desinteresada? Y si nacemos buenos y solo la sociedad nos corrompe (Rousseau), ¿cómo pudo una especie buena inventar una sociedad tan cruel?",
    glosario: capitulo4
  },
  'cap-5': {
    asalto1: "Paradoja de los sofistas: Si hacer trampa sin que te descubran es 'de sabios' porque las normas solo sirven al poderoso, imagina un mundo donde médicos, ingenieros y jueces aplicaran esa misma regla para aprobar sus exámenes. ¿En qué momento tu propia astucia se volvería en tu contra?",
    asalto2: "Paradoja de Sócrates: Si es preferible sufrir una injusticia antes que cometerla y nunca hay que romper las reglas, imagina un sistema de evaluación o una ley profundamente injusta donde ser 100% honesto te condene al fracaso mientras los corruptos ganan. ¿Sigue siendo sabio obedecer?",
    glosario: capitulo5
  },
  'cap-6': {
    asalto1: "Paradoja de Camus: Si la vida no tiene ningún sentido ni propósito, pero debemos rebelarnos y ser felices empujando nuestra roca como Sísifo, imagina a alguien agotado por un sufrimiento real. ¿No resulta contradictorio exigirle alegría frente a un esfuerzo que nunca lleva a nada?",
    asalto2: "Paradoja de Marcel y Cioran: Si el sentido de la vida solo aparece en la fe (Marcel), ¿qué ocurre con quienes no logran creer? Y si pensar en la muerte nos ayuda a valorar la vida (Cioran), ¿en qué momento esa obsesión deja de dar vitalidad y empieza a paralizar?",
    glosario: capitulo6
  },
  'cap-7': {
    asalto1: "Paradoja de Pascal: Si conviene creer en Dios como una apuesta estratégica para ganar el cielo y evitar el infierno, imagina a un Dios que ve tus intenciones. ¿Puede ser auténtica una fe que nace del cálculo y del interés propio?",
    asalto2: "Paradoja de Russell, Dawkins y Kierkegaard: Si solo debemos aceptar aquello que tiene pruebas científicas (Russell/Dawkins), ¿qué pasa con el amor, la justicia o el sentido de la vida? Y si la fe es un salto al vacío sin razones (Kierkegaard), ¿cómo distinguirla de cualquier fanatismo?",
    glosario: capitulo7
  },
  'cap-8': {
    asalto1: "Paradoja de Aristipo: Si ningún placer es malo siempre que tú lo domines y sepas salir a tiempo, imagina una sustancia o hábito que altera precisamente tu capacidad de juzgar cuándo parar. ¿No es una trampa creer que siempre conservas el control?",
    asalto2: "Paradoja de Epicuro y Escohotado: Si para ser feliz hay que evitar todo placer intenso que pueda traer dolor futuro (Epicuro), ¿no terminaríamos llevando una vida tan precavida y apagada que renunciaríamos a vivir experiencias memorables?",
    glosario: capitulo8
  },
  'cap-9': {
    asalto1: "Paradoja de Diógenes e Hiparquía: Si la verdadera libertad exige burlarse de todas las convenciones sociales y vivir sin vergüenza, imagina qué pasaría si todos actuaran así al mismo tiempo en tu ciudad o colegio. ¿Seguiría siendo posible convivir o la libertad de unos aplastaría la de otros?",
    asalto2: "Paradoja de Descartes y Foucault: Si lo más prudente es adaptarse a lo normal para vivir en paz (Descartes), ¿en qué momento esa prudencia se convierte en complicidad con injusticias que hoy nos parecen 'normales' (Foucault)?",
    glosario: capitulo9
  },
  'cap-10': {
    asalto1: "Paradoja de Kierkegaard y Sartre: Si estamos condenados a ser libres y somos 100% responsables de todo lo que nos pasa sin excusas, imagina a alguien que nace en condiciones extremas de pobreza o violencia. ¿No resulta cruel y contradictorio decirle que su destino depende solo de sus elecciones?",
    asalto2: "Paradoja de Platón y Spinoza: Si conviene dejar nuestras decisiones en manos de los sabios (Platón) o aceptar que todo está determinado (Spinoza), ¿para qué seguir esforzándonos por pensar o responsabilizarnos de nuestros errores?",
    glosario: capitulo10
  },
  'cap-11': {
    asalto1: "Paradoja de Boecio: Si la clave para no sufrir es no poner tu felicidad en nada que la suerte pueda quitarte (salud, proyectos, personas), imagina cómo sería vivir sin apegarse a nada de eso. ¿No terminarías renunciando justamente a lo que hace que la vida valga la pena?",
    asalto2: "Paradoja de Schopenhauer y Leibniz: Si todo deseo es sufrimiento (Schopenhauer), ¿qué sentido tiene seguir deseando dejar de sufrir? Y si este es el mejor mundo posible donde cada fracaso sirve para un bien mayor (Leibniz), ¿qué le dirías a alguien que sufre una tragedia absurda?",
    glosario: capitulo11
  },
  'cap-12': {
    asalto1: "Paradoja de Lyotard y Vattimo: Si 'no hay hechos, solo interpretaciones' y toda verdad es una imposición del poder, imagina qué ocurre cuando alguien niega un crimen histórico real diciendo que es 'solo otra interpretación'. ¿Cómo defendemos la justicia sin una verdad común?",
    asalto2: "Paradoja de Hegel y Fukuyama: Si la historia es un progreso constante hacia la libertad definitiva, imagina un retroceso actual en derechos o guerras. ¿No sirve la idea de 'progreso inevitable' para justificar o minimizar el sufrimiento de quienes quedan aplastados en el camino?",
    glosario: capitulo12
  },
  'cap-13': {
    asalto1: "Paradoja de Marco Aurelio: Si para no sufrir ante una ruptura debemos dominar las emociones y aceptar con calma que nada nos pertenece, imagina una relación donde ambos practican ese desapego total desde el primer día. ¿Se puede amar de verdad sin arriesgarse a sufrir?",
    asalto2: "Paradoja de Nietzsche: Si el odio y el dolor de un desamor no deben reprimirse sino transformarse en fuerza creativa, imagina una situación cotidiana donde dar rienda suelta a ese rencor termine destruyendo a otros o consumiéndote a ti mismo. ¿Cuál es el límite de esa propuesta?",
    glosario: capitulo13
  },
  'cap-14': {
    asalto1: "Paradoja de Epicteto: Si debemos mirar a quienes amamos como vasijas frágiles que en cualquier momento se romperán para no sufrir cuando mueran, imagina cómo afectaría esa actitud a tu forma de quererlos hoy. ¿No empobrece el vínculo protegerse tanto del dolor?",
    asalto2: "Paradoja de Buda: Si el sufrimiento nace del apego al deseo y la solución es extinguir el apego, imagina a alguien que logra no apegarse a ninguna persona ni proyecto. ¿Seguiría sintiendo compasión real por el dolor ajeno o se volvería indiferente?",
    glosario: capitulo14
  },
  'cap-15': {
    asalto1: "Paradoja de Epicuro: Si la muerte no es nada para nosotros porque cuando llega ya no sentimos nada, imagina qué pasaría con el valor que le damos a la vida ajena o al asesinato. Si morir no daña al que muere, ¿por qué consideramos la muerte una tragedia?",
    asalto2: "Paradoja de Heidegger: Si tener presente nuestra muerte a cada instante nos vuelve auténticos y nos hace ver lo superficial de la vida diaria, imagina vivir todo el día pensando en que puedes morir hoy. ¿Te haría más libre o te impediría construir proyectos a largo plazo?",
    glosario: capitulo15
  },
  'cap-16': {
    asalto1: "Paradoja de Thoreau: Si la verdadera libertad consiste en reducir tus necesidades al mínimo y vivir aislado en los bosques sin depender del sistema, imagina qué ocurriría si millones de personas hicieran lo mismo o si enfermaras gravemente allí. ¿Qué privilegios ocultos requiere esa 'vida sencilla'?",
    asalto2: "Paradoja de Aristóteles: Si se necesita cierta riqueza material para poder ser feliz y practicar virtudes como la generosidad, ¿significa eso que una persona pobre está condenada a no ser plenamente virtuosa ni feliz?",
    glosario: capitulo16
  },
  'cap-17': {
    asalto1: "Paradoja de la Escuela de Fráncfort: Si el sistema capitalista y la publicidad manipulan todos nuestros deseos para hacernos infelices y consumir, imagina que decides rechazar todo lo que el mercado ofrece. ¿Cómo saber si tu deseo de rebelarte no es también otro producto que el sistema te vende?",
    asalto2: "Paradoja de Aristóteles y Kant: Si la felicidad depende de entrenar virtudes personales (Aristóteles), ¿no corremos el riesgo de culpar de su depresión a quien vive en condiciones injustas? Y si la felicidad es totalmente subjetiva (Kant), ¿por qué tantas personas buscan lo mismo y siguen sintiéndose vacías?",
    glosario: capitulo17
  },
  'cap-18': {
    asalto1: "Paradoja de Descartes: Si no debemos aceptar nada como verdadero hasta que nuestra propia razón lo compruebe sin ninguna duda, imagina intentar pasar un solo día aplicando esa regla a la medicina, la ciencia o lo que te dicen tus cercanos. ¿Podrías vivir sin confiar en nadie?",
    asalto2: "Paradoja de Hume y el pragmatismo: Si solo es legítimo lo que percibimos con los sentidos (Hume), ¿cómo probamos la existencia del futuro o de las leyes científicas? Y si verdadero es 'lo que funciona' (James), ¿no validaríamos mentiras útiles que generan bienestar falso?",
    glosario: capitulo18
  },
  'cap-19': {
    asalto1: "Paradoja de Simone Weil y Platón: Si no debemos votar porque los partidos corrompen la razón (Weil) o porque la mayoría es ignorante (Platón), imagina qué pasa cuando los ciudadanos críticos se abstienen o dejan el poder a una élite de 'sabios'. ¿Quién garantiza que esos expertos no abusen del poder?",
    asalto2: "Paradoja de Gramsci y Russell: Si abstenerse es ser un indiferente cómplice del fascismo (Gramsci) y debemos votar siempre para proteger a las minorías (Russell), imagina una elección donde todos los candidatos disponibles son corruptos o dañinos. ¿Votar por el 'mal menor' realmente mejora la democracia?",
    glosario: capitulo19
  },
  'cap-20': {
    asalto1: "Paradoja de Simone de Beauvoir: Si toda diferencia entre hombres y mujeres es una construcción cultural creada para someter, imagina qué ocurre cuando una mujer elige libremente roles tradicionales (como dedicarse al hogar). ¿Es realmente libre su elección o el feminismo termina diciéndole cómo debe ser mujer?",
    asalto2: "Paradoja de Ortega y Gasset: Si hombres y mujeres tienen esencias naturalmente distintas que deben 'complementarse' en lugar de igualarse, imagina cómo esa misma idea puede usarse para justificar que unos ocupen el poder público y otras queden relegadas al cuidado. ¿Dónde termina la complementariedad y empieza la desigualdad?",
    glosario: capitulo20
  },
  'cap-21': {
    asalto1: "Paradoja de Platón: Si el amor más elevado consiste en amar la idea pura de Belleza más allá del cuerpo mortal, imagina cómo se sentiría tu pareja si le dijeras que la amas solo como un escalón hacia una idea perfecta. ¿No termina ese amor ideal borrando a la persona real?",
    asalto2: "Paradoja de Schopenhauer: Si el amor es únicamente una trampa biológica para reproducir la especie, imagina cómo explicaría esta teoría el amor entre personas que no pueden o no quieren tener hijos, o que siguen amándose en la vejez. ¿Qué se le escapa a la biología?",
    glosario: capitulo21
  },
  'cap-22': {
    asalto1: "Paradoja de Proudhon y Marx: Si la propiedad privada es un robo y todo debería ser común, imagina una comunidad donde nadie es dueño de lo que produce con su esfuerzo. ¿Cómo evitarías que unos se aprovechen del trabajo de otros o que nadie cuide lo que es de todos?",
    asalto2: "Paradoja de Locke: Si el trabajo legítima la propiedad privada de lo que antes era común, imagina un mundo donde unos pocos llegan primero y se apropian de toda la tierra y el agua. ¿Qué libertad real le queda a quien nace después sin nada propio sobre lo que trabajar?",
    glosario: capitulo22
  },
  'cap-23': {
    asalto1: "Paradoja de Locke y Russell: Si el significado real de 'te quiero' depende de tus vivencias internas privadas y nadie más puede acceder a ellas, ¿cómo es posible que los seres humanos logremos entendernos, consolar a otros o ponernos de acuerdo usando palabras?",
    asalto2: "Paradoja de Wittgenstein: Si el significado de una palabra depende solo del 'juego de lenguaje' y del uso que le demos en cada contexto, imagina una discusión donde alguien miente o manipula diciendo 'solo era una broma'. Si todo depende del uso, ¿cómo exigimos responsabilidad por lo que se dice?",
    glosario: capitulo23
  },
  'cap-24': {
    asalto1: "Paradoja de Julián Marías: Si desde la concepción el feto es una persona con pleno derecho a la vida que nunca puede interrumpirse, imagina un caso extremo donde continuar el embarazo ponga en peligro la vida de la madre o provenga de una violación. ¿Cómo resolver el choque entre dos personas con igual dignidad?",
    asalto2: "Paradoja de Judith J. Thomson: Si nadie está obligado a ceder su cuerpo para mantener con vida a otra persona (como en el experimento del cantante), imagina llevar ese argumento al extremo: ¿justificaría eso desconectarse o abortar en el octavo mes de embarazo solo por ejercer autonomía corporal?",
    glosario: capitulo24
  },
  'cap-25': {
    asalto1: "Paradoja de Aristóteles y Gorgias: Si el buen arte es simplemente el que imita bien la realidad o el que entretiene y emociona a las masas, imagina un anuncio publicitario o una noticia falsa que emociona y engaña a millones. ¿Tendríamos que llamarlo una obra maestra del arte?",
    asalto2: "Paradoja de Theodor Adorno: Si el arte masivo y comercial solo sirve para adormecernos y el 'arte auténtico' debe ser difícil y crítico, imagina un arte que solo entienden unos pocos intelectuales. ¿No termina ese arte crítico volviéndose elitista e incapaz de transformar a la mayoría?",
    glosario: capitulo25
  },
  'cap-26': {
    asalto1: "Paradoja de la meritocracia y Ayn Rand: Si una sociedad justa es aquella donde cada uno obtiene exactamente lo que logra con su esfuerzo sin ayudas especiales, imagina una carrera donde algunos parten 50 metros atrás por una condición que no eligieron. ¿Premiar al primero sigue siendo mérito o es solo premiar la suerte?",
    asalto2: "Paradoja de John Rawls: Si bajo el velo de la ignorancia diseñamos reglas para proteger siempre a los menos aventajados, imagina un sistema educativo o laboral donde se nivele tanto hacia abajo que ya no importe esforzarse ni destacarse. ¿En qué momento la igualdad de resultados se vuelve injusta?",
    glosario: capitulo26
  },
  'cap-27': {
    asalto1: "Paradoja de Singer y Regan: Si cualquier ser capaz de sufrir o tener vida psíquica tiene derechos morales equivalentes a los humanos, imagina un dilema real donde salvar a un animal o evitar su sufrimiento choque con la alimentación o la investigación médica humana. ¿Dónde trazamos el límite sin caer en contradicciones?",
    asalto2: "Paradoja de Descartes y Kant: Si solo los seres racionales y autónomos merecen derechos directos (Kant), imagina aplicar ese criterio estrictamente a bebés recién nacidos o personas con demencia severa que no pueden razonar. ¿No deja esa regla desprotegidos a muchos seres humanos?",
    glosario: capitulo27
  },
  'cap-28': {
    asalto1: "Paradoja de Auguste Comte: Si la ciencia y la tecnología nunca deben ser frenadas por la moral porque son el motor del progreso, imagina un avance técnico como 'Arkangel' o la manipulación genética sin límites éticos. ¿En qué momento el progreso técnico termina destruyendo lo que nos hace humanos?",
    asalto2: "Paradoja de Hans Jonas y Marcuse: Si debemos prohibir toda tecnología cuyas consecuencias no podamos controlar por completo (Jonas) o rechazarla porque nos domina (Marcuse), imagina aplicar esa regla a inventos como internet, las vacunas o la electricidad. ¿No terminaríamos paralizando avances que salvan vidas?",
    glosario: capitulo28
  }
};