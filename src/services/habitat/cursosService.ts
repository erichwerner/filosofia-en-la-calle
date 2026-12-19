import {
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  collection,
  addDoc,
  query,
  where,
  getDocs,
  updateDoc,
  arrayUnion,
  arrayRemove,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../firebase';
import { generarCodigoAleatorio } from './utils';
import type { UserProfile, UserRole } from './authService';

export interface Curso {
  id: string;
  grupo: string;
  nombre: string;
  claveIngreso: string;
  profesorId: string;
  profesorEmail: string;
  activo: boolean;
  estudiantes: string[];
}

export async function crearCurso(
  profesorId: string,
  profesorEmail: string,
  grupo: string,
  nombre: string,
  clavePersonalizada?: string
): Promise<Curso> {
  const grupoLimpio = grupo.trim().toUpperCase();
  const nombreLimpio = nombre.trim() || `Grupo ${grupoLimpio}`;
  const claveIngreso = (clavePersonalizada?.trim() || generarCodigoAleatorio(grupoLimpio)).toUpperCase();

  const q = query(collection(db, 'cursos'), where('claveIngreso', '==', claveIngreso));
  const existentes = await getDocs(q);
  if (!existentes.empty) {
    throw new Error(`La clave "${claveIngreso}" ya está en uso. Prueba con otra.`);
  }

  const docRef = await addDoc(collection(db, 'cursos'), {
    grupo: grupoLimpio,
    nombre: nombreLimpio,
    claveIngreso,
    profesorId,
    profesorEmail,
    activo: true,
    estudiantes: [],
    createdAt: serverTimestamp()
  });

  return {
    id: docRef.id,
    grupo: grupoLimpio,
    nombre: nombreLimpio,
    claveIngreso,
    profesorId,
    profesorEmail,
    activo: true,
    estudiantes: []
  };
}

export async function obtenerCursosDocente(profesorId: string, esAdmin: boolean): Promise<Curso[]> {
  const cursosRef = collection(db, 'cursos');
  const q = esAdmin ? cursosRef : query(cursosRef, where('profesorId', '==', profesorId));
  const snap = await getDocs(q);

  return snap.docs.map((d) => {
    const data = d.data() as Partial<Curso>;
    return {
      id: d.id,
      grupo: data.grupo || 'SIN GRUPO',
      nombre: data.nombre || 'Curso sin nombre',
      claveIngreso: data.claveIngreso || '',
      profesorId: data.profesorId || '',
      profesorEmail: data.profesorEmail || '',
      activo: data.activo ?? true,
      estudiantes: data.estudiantes || []
    };
  });
}

export async function cambiarEstadoCurso(cursoId: string, activo: boolean): Promise<void> {
  await updateDoc(doc(db, 'cursos', cursoId), { activo });
}

export async function eliminarCurso(cursoId: string): Promise<void> {
  await deleteDoc(doc(db, 'cursos', cursoId));
}

export async function obtenerEstudiantesDeCurso(uids: string[]): Promise<UserProfile[]> {
  if (!uids || uids.length === 0) return [];
  return Promise.all(
    uids.map(async (uid) => {
      const snap = await getDoc(doc(db, 'usuarios', uid));
      if (snap.exists()) {
        const data = snap.data() as Partial<UserProfile>;
        return {
          uid,
          email: data.email || uid,
          nombre: data.nombre || '',
          rol: data.rol || 'estudiante',
          cursosInscritos: data.cursosInscritos || []
        };
      }
      return {
        uid,
        email: uid,
        nombre: '',
        rol: 'estudiante' as UserRole,
        cursosInscritos: []
      };
    })
  );
}

export async function eliminarEstudianteDeCurso(cursoId: string, uid: string): Promise<void> {
  await updateDoc(doc(db, 'cursos', cursoId), {
    estudiantes: arrayRemove(uid)
  });
  await setDoc(
    doc(db, 'usuarios', uid),
    { cursosInscritos: arrayRemove(cursoId) },
    { merge: true }
  );
}

export async function unirseACursoPorClave(uid: string, clave: string): Promise<Curso> {
  const claveLimpia = clave.trim().toUpperCase();
  const q = query(
    collection(db, 'cursos'),
    where('claveIngreso', '==', claveLimpia),
    where('activo', '==', true)
  );
  const snap = await getDocs(q);

  if (snap.empty) {
    throw new Error('Clave inválida o el curso ya no acepta inscripciones.');
  }

  const cursoDoc = snap.docs[0];
  const cursoData = cursoDoc.data() as Omit<Curso, 'id'>;

  await updateDoc(doc(db, 'cursos', cursoDoc.id), {
    estudiantes: arrayUnion(uid)
  });

  await setDoc(
    doc(db, 'usuarios', uid),
    { cursosInscritos: arrayUnion(cursoDoc.id) },
    { merge: true }
  );

  return {
    id: cursoDoc.id,
    ...cursoData,
    estudiantes: Array.from(new Set([...(cursoData.estudiantes || []), uid]))
  };
}