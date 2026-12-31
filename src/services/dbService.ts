// src/services/dbService.ts
import {
  collection,
  addDoc,
  serverTimestamp,
  query,
  getDocs,
  orderBy,
  Timestamp,
  doc,
  setDoc,
  getDoc,
  deleteDoc
} from 'firebase/firestore';
import { db, auth } from './firebase';

export type NivelLogro = 'inicial' | 'en_desarrollo' | 'logrado' | 'destacado';

export interface EvaluacionDocente {
  capituloId: string;
  preconceptual: NivelLogro;
  lecturaPostIts: NivelLogro;
  argumentacionAgora: NivelLogro;
  protocoloOralidad: NivelLogro;
  retroalimentacion: string;
  fechaEvaluacion?: Timestamp;
}

export interface MensajeDebate {
  id: string;
  leftResponse: string;
  studentIdea: string;
  rightResponse: string;
  leftDeepened?: string;
  rightDeepened?: string;
  leftScore?: number | null;
  rightScore?: number | null;
  leftFocus?: string;
  rightFocus?: string;
}

export interface SesionDebate {
  nombreSesion: string;
  capituloId: string;
  reflexion: string;
  turnos: MensajeDebate[];
  conclusion?: string;
  savedNotes?: string[];
}

export interface DebateGuardado extends SesionDebate {
  id: string;
  fechaCreacion: Timestamp;
}

export interface Borrador {
  stage: string;
  selectedChapterId: string | null;
  chapterReflection: string;
  sessionName: string;
  turnos: MensajeDebate[];
  showChat: boolean;
  isClosing?: boolean;
  conclusion?: string;
  savedNotes?: string[];
  porcentajePreconceptual?: number;
  origenEvaluacionPreconceptual?: 'ia' | 'local';
}

export interface ProgresoEstudiante {
  borrador: Borrador | null;
  debates: DebateGuardado[];
  evaluaciones: Record<string, EvaluacionDocente>;
}

const requerirUsuarioAutenticado = (mensaje: string) => {
  const usuarioActual = auth.currentUser;
  if (!usuarioActual) {
    throw new Error(mensaje);
  }
  return usuarioActual;
};

const clonarSinUndefined = <T>(valor: T): T => JSON.parse(JSON.stringify(valor)) as T;

export const guardarDebateEnNube = async (datosSesion: SesionDebate) => {
  const usuarioActual = requerirUsuarioAutenticado(
    'Debes iniciar sesión para guardar tu progreso.'
  );

  try {
    const datosLimpios = clonarSinUndefined(datosSesion);

    const docRef = await addDoc(collection(db, `usuarios/${usuarioActual.uid}/debates`), {
      ...datosLimpios,
      fechaCreacion: serverTimestamp()
    });
    return docRef.id;
  } catch (error) {
    console.error('Error guardando en Firestore:', error);
    throw error;
  }
};

export const obtenerMisDebates = async () => {
  const usuarioActual = requerirUsuarioAutenticado(
    'Debes iniciar sesión para ver tus debates.'
  );

  try {
    const q = query(
      collection(db, `usuarios/${usuarioActual.uid}/debates`),
      orderBy('fechaCreacion', 'desc')
    );
    const querySnapshot = await getDocs(q);
    const debates: DebateGuardado[] = [];
    querySnapshot.forEach((documento) =>
      debates.push({ id: documento.id, ...documento.data() } as DebateGuardado)
    );
    return debates;
  } catch (error) {
    console.error('Error obteniendo debates:', error);
    throw error;
  }
};

export const guardarBorradorEnNube = async (estado: Borrador) => {
  const usuarioActual = auth.currentUser;
  if (!usuarioActual) return;
  try {
    const refBorrador = doc(db, `usuarios/${usuarioActual.uid}/borradores/borrador_activo`);
    const estadoLimpio = clonarSinUndefined(estado);

    await setDoc(
      refBorrador,
      { ...estadoLimpio, ultimaActualizacion: serverTimestamp() },
      { merge: true }
    );
  } catch (error) {
    console.error('Error autoguardando:', error);
  }
};

export const obtenerBorradorDeNube = async () => {
  const usuarioActual = auth.currentUser;
  if (!usuarioActual) return null;
  try {
    const refBorrador = doc(db, `usuarios/${usuarioActual.uid}/borradores/borrador_activo`);
    const documento = await getDoc(refBorrador);
    if (documento.exists()) return documento.data() as Borrador;
    return null;
  } catch (error) {
    console.error('Error recuperando borrador:', error);
    return null;
  }
};

export const eliminarBorradorDeNube = async () => {
  const usuarioActual = auth.currentUser;
  if (!usuarioActual) return;
  try {
    const refBorrador = doc(db, `usuarios/${usuarioActual.uid}/borradores/borrador_activo`);
    await deleteDoc(refBorrador);
  } catch (error) {
    console.error('Error limpiando borrador:', error);
  }
};

export const obtenerProgresoEstudiante = async (uid: string): Promise<ProgresoEstudiante> => {
  requerirUsuarioAutenticado('Debes iniciar sesión para consultar el progreso.');

  const refBorrador = doc(db, `usuarios/${uid}/borradores/borrador_activo`);
  const qDebates = query(
    collection(db, `usuarios/${uid}/debates`),
    orderBy('fechaCreacion', 'desc')
  );
  const refEvaluaciones = collection(db, `usuarios/${uid}/evaluaciones`);

  const [resBorrador, resDebates, resEvaluaciones] = await Promise.allSettled([
    getDoc(refBorrador),
    getDocs(qDebates),
    getDocs(refEvaluaciones)
  ]);

  let borrador: Borrador | null = null;
  if (resBorrador.status === 'fulfilled') {
    borrador = resBorrador.value.exists() ? (resBorrador.value.data() as Borrador) : null;
  } else {
    console.error('Error obteniendo borrador del estudiante:', resBorrador.reason);
  }

  const debates: DebateGuardado[] = [];
  if (resDebates.status === 'fulfilled') {
    resDebates.value.forEach((d) => debates.push({ id: d.id, ...d.data() } as DebateGuardado));
  } else {
    console.error('Error obteniendo debates del estudiante:', resDebates.reason);
  }

  const evaluaciones: Record<string, EvaluacionDocente> = {};
  if (resEvaluaciones.status === 'fulfilled') {
    resEvaluaciones.value.forEach((d) => {
      evaluaciones[d.id] = d.data() as EvaluacionDocente;
    });
  } else {
    console.error('Error obteniendo evaluaciones del estudiante:', resEvaluaciones.reason);
  }

  if (
    resBorrador.status === 'rejected' &&
    resDebates.status === 'rejected' &&
    resEvaluaciones.status === 'rejected'
  ) {
    throw new Error('No se pudo cargar el progreso del estudiante.');
  }

  return { borrador, debates, evaluaciones };
};

export const guardarEvaluacionDocente = async (
  uid: string,
  evaluacion: Omit<EvaluacionDocente, 'fechaEvaluacion'>
) => {
  requerirUsuarioAutenticado('Debes iniciar sesión para guardar la evaluación.');

  try {
    const refEval = doc(db, `usuarios/${uid}/evaluaciones/${evaluacion.capituloId}`);
    await setDoc(
      refEval,
      {
        ...evaluacion,
        retroalimentacion: evaluacion.retroalimentacion ?? '',
        fechaEvaluacion: serverTimestamp()
      },
      { merge: true }
    );
  } catch (error) {
    console.error('Error guardando evaluación docente:', error);
    throw error;
  }
};

export const desbloquearCapituloEstudiante = async (uid: string) => {
  requerirUsuarioAutenticado('Debes iniciar sesión para desbloquear el capítulo.');

  try {
    const refBorrador = doc(db, `usuarios/${uid}/borradores/borrador_activo`);
    await deleteDoc(refBorrador);
  } catch (error) {
    console.error('Error desbloqueando capítulo del estudiante:', error);
    throw error;
  }
};