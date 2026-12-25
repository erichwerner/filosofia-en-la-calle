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

export const guardarDebateEnNube = async (datosSesion: SesionDebate) => {
  const usuarioActual = auth.currentUser;
  if (!usuarioActual) throw new Error('Debes iniciar sesión para guardar tu progreso.');

  try {
    const datosLimpios = JSON.parse(JSON.stringify(datosSesion));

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
  const usuarioActual = auth.currentUser;
  if (!usuarioActual) throw new Error('Debes iniciar sesión para ver tus debates.');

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
    const estadoLimpio = JSON.parse(JSON.stringify(estado));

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
  try {
    const refBorrador = doc(db, `usuarios/${uid}/borradores/borrador_activo`);
    const qDebates = query(
      collection(db, `usuarios/${uid}/debates`),
      orderBy('fechaCreacion', 'desc')
    );
    const refEvaluaciones = collection(db, `usuarios/${uid}/evaluaciones`);

    const [snapBorrador, snapDebates, snapEvaluaciones] = await Promise.all([
      getDoc(refBorrador),
      getDocs(qDebates),
      getDocs(refEvaluaciones)
    ]);

    const borrador = snapBorrador.exists() ? (snapBorrador.data() as Borrador) : null;
    const debates: DebateGuardado[] = [];
    snapDebates.forEach((d) => debates.push({ id: d.id, ...d.data() } as DebateGuardado));

    const evaluaciones: Record<string, EvaluacionDocente> = {};
    snapEvaluaciones.forEach((d) => {
      evaluaciones[d.id] = d.data() as EvaluacionDocente;
    });

    return { borrador, debates, evaluaciones };
  } catch (error) {
    console.error('Error obteniendo progreso del estudiante:', error);
    return { borrador: null, debates: [], evaluaciones: {} };
  }
};

export const guardarEvaluacionDocente = async (
  uid: string,
  evaluacion: Omit<EvaluacionDocente, 'fechaEvaluacion'>
) => {
  try {
    const refEval = doc(db, `usuarios/${uid}/evaluaciones/${evaluacion.capituloId}`);
    await setDoc(
      refEval,
      {
        ...evaluacion,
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
  try {
    const refBorrador = doc(db, `usuarios/${uid}/borradores/borrador_activo`);
    await deleteDoc(refBorrador);
  } catch (error) {
    console.error('Error desbloqueando capítulo del estudiante:', error);
    throw error;
  }
};