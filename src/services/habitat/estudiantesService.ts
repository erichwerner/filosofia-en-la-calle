import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../firebase';
import { generarCodigoAleatorio } from './utils';

export interface EstudianteAutorizado {
  id: string;
  cursoId: string;
  cursoGrupo: string;
  nombre: string;
  clave: string;
  activa: boolean;
  uidVinculado: string | null;
  profesorId: string;
}

export async function crearEstudianteAutorizado(
  profesorId: string,
  cursoId: string,
  cursoGrupo: string,
  nombre: string,
  clavePersonalizada?: string
): Promise<EstudianteAutorizado> {
  const nombreLimpio = nombre.trim();
  if (!nombreLimpio) throw new Error('Debes ingresar el nombre del estudiante.');

  const grupoLimpio = cursoGrupo.trim().toUpperCase();
  const clave = (clavePersonalizada?.trim() || generarCodigoAleatorio(grupoLimpio)).toUpperCase();

  // Verificar que la clave no exista en estudiantes ni en claves docentes
  const [snapEst, snapProf] = await Promise.all([
    getDocs(query(collection(db, 'estudiantesAutorizados'), where('clave', '==', clave))),
    getDocs(query(collection(db, 'clavesDocentes'), where('clave', '==', clave)))
  ]);

  if (!snapEst.empty || !snapProf.empty) {
    throw new Error(`La clave "${clave}" ya está en uso. Usa otra.`);
  }

  const docRef = await addDoc(collection(db, 'estudiantesAutorizados'), {
    cursoId,
    cursoGrupo: grupoLimpio,
    nombre: nombreLimpio,
    clave,
    activa: true,
    uidVinculado: null,
    profesorId,
    createdAt: serverTimestamp()
  });

  return {
    id: docRef.id,
    cursoId,
    cursoGrupo: grupoLimpio,
    nombre: nombreLimpio,
    clave,
    activa: true,
    uidVinculado: null,
    profesorId
  };
}

export async function obtenerEstudiantesAutorizados(cursoId: string): Promise<EstudianteAutorizado[]> {
  const q = query(collection(db, 'estudiantesAutorizados'), where('cursoId', '==', cursoId));
  const snap = await getDocs(q);

  return snap.docs.map((d) => {
    const data = d.data() as Partial<EstudianteAutorizado>;
    return {
      id: d.id,
      cursoId: data.cursoId || cursoId,
      cursoGrupo: data.cursoGrupo || '',
      nombre: data.nombre || 'Sin nombre',
      clave: data.clave || '',
      activa: data.activa ?? true,
      uidVinculado: data.uidVinculado || null,
      profesorId: data.profesorId || ''
    };
  });
}

export async function cambiarEstadoEstudianteAutorizado(id: string, activa: boolean): Promise<void> {
  await updateDoc(doc(db, 'estudiantesAutorizados', id), { activa });
}

export async function eliminarEstudianteAutorizado(id: string): Promise<void> {
  await deleteDoc(doc(db, 'estudiantesAutorizados', id));
}