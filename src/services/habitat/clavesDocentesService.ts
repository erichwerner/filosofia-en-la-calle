import {
  doc,
  deleteDoc,
  collection,
  addDoc,
  query,
  where,
  getDocs,
  updateDoc,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../firebase';
import { generarCodigoAleatorio } from './utils';

export interface ClaveDocente {
  id: string;
  clave: string;
  etiqueta: string;
  activa: boolean;
  usadaPor: string[];
}

export async function generarClaveDocente(
  adminUid: string,
  etiqueta: string,
  clavePersonalizada?: string
): Promise<ClaveDocente> {
  const clave = (clavePersonalizada?.trim() || generarCodigoAleatorio('PROF')).toUpperCase();
  const etiquetaLimpia = etiqueta.trim() || 'Docente autorizado';

  const q = query(collection(db, 'clavesDocentes'), where('clave', '==', clave));
  const existentes = await getDocs(q);
  if (!existentes.empty) {
    throw new Error(`La clave docente "${clave}" ya existe.`);
  }

  const docRef = await addDoc(collection(db, 'clavesDocentes'), {
    clave,
    etiqueta: etiquetaLimpia,
    activa: true,
    usadaPor: [],
    creadaPor: adminUid,
    createdAt: serverTimestamp()
  });

  return {
    id: docRef.id,
    clave,
    etiqueta: etiquetaLimpia,
    activa: true,
    usadaPor: []
  };
}

export async function obtenerClavesDocentes(): Promise<ClaveDocente[]> {
  const snap = await getDocs(collection(db, 'clavesDocentes'));
  return snap.docs.map((d) => {
    const data = d.data() as Partial<ClaveDocente>;
    return {
      id: d.id,
      clave: data.clave || '',
      etiqueta: data.etiqueta || 'Docente',
      activa: data.activa ?? true,
      usadaPor: data.usadaPor || []
    };
  });
}

export async function cambiarEstadoClaveDocente(id: string, activa: boolean): Promise<void> {
  await updateDoc(doc(db, 'clavesDocentes', id), { activa });
}

export async function eliminarClaveDocente(id: string): Promise<void> {
  await deleteDoc(doc(db, 'clavesDocentes', id));
}