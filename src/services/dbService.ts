import { collection, addDoc, serverTimestamp, query, getDocs, orderBy, Timestamp, doc, setDoc, getDoc, deleteDoc } from 'firebase/firestore';
import { db, auth } from './firebase';

export interface MensajeDebate {
  id: string;
  leftResponse: string;
  studentIdea: string;
  rightResponse: string;
  leftScore?: number | null; 
  rightScore?: number | null;
}

export interface SesionDebate {
  nombreSesion: string;
  capituloId: string;
  reflexion: string;
  turnos: MensajeDebate[];
  conclusion?: string;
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
}

export const guardarDebateEnNube = async (datosSesion: SesionDebate) => {
  const usuarioActual = auth.currentUser;
  if (!usuarioActual) throw new Error("Debes iniciar sesión para guardar tu progreso.");

  try {
    // NUEVO: Limpiamos cualquier "undefined" oculto antes de enviar a Firebase
    const datosLimpios = JSON.parse(JSON.stringify(datosSesion));
    
    const docRef = await addDoc(collection(db, `usuarios/${usuarioActual.uid}/debates`), {
      ...datosLimpios,
      fechaCreacion: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    console.error("Error guardando en Firestore:", error);
    throw error;
  }
};

export const obtenerMisDebates = async () => {
  const usuarioActual = auth.currentUser;
  if (!usuarioActual) throw new Error("Debes iniciar sesión para ver tus debates.");

  try {
    const q = query(collection(db, `usuarios/${usuarioActual.uid}/debates`), orderBy("fechaCreacion", "desc"));
    const querySnapshot = await getDocs(q);
    const debates: DebateGuardado[] = [];
    querySnapshot.forEach((documento) => debates.push({ id: documento.id, ...documento.data() } as DebateGuardado));
    return debates;
  } catch (error) {
    console.error("Error obteniendo debates:", error);
    throw error;
  }
};

export const guardarBorradorEnNube = async (estado: Borrador) => {
  const usuarioActual = auth.currentUser;
  if (!usuarioActual) return;
  try {
    const refBorrador = doc(db, `usuarios/${usuarioActual.uid}/borradores/borrador_activo`);
    
    // NUEVO: Limpiamos cualquier "undefined" oculto antes de enviar el autoguardado
    const estadoLimpio = JSON.parse(JSON.stringify(estado));
    
    await setDoc(refBorrador, { ...estadoLimpio, ultimaActualizacion: serverTimestamp() }, { merge: true });
  } catch (error) {
    console.error("Error autoguardando:", error);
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
    console.error("Error recuperando borrador:", error);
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
    console.error("Error limpiando borrador:", error);
  }
};