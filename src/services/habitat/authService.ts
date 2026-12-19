import {
  doc,
  getDoc,
  setDoc,
  collection,
  query,
  where,
  getDocs,
  updateDoc,
  arrayUnion,
  serverTimestamp
} from 'firebase/firestore';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  deleteUser,
  signOut
} from 'firebase/auth';
import { auth, db } from '../firebase';
import { DOMINIO_INTERNO, normalizarIdentificador, derivarPasswordDesdeClave } from './utils';

export type UserRole = 'admin' | 'profesor' | 'estudiante';

const ADMIN_EMAILS = ['administrador@clase.com', 'erichbayer@clase.com', 'erickbayer@gmail.com'];

export interface UserProfile {
  uid: string;
  email: string;
  nombre?: string;
  rol: UserRole;
  cursosInscritos: string[];
}

export async function obtenerOCrearPerfilUsuario(
  uid: string,
  email: string,
  nombre?: string
): Promise<UserProfile> {
  const userRef = doc(db, 'usuarios', uid);
  const snap = await getDoc(userRef);

  const esAdmin = ADMIN_EMAILS.includes(email.toLowerCase());

  if (snap.exists()) {
    const data = snap.data() as Partial<UserProfile>;
    const rolActual: UserRole = esAdmin ? 'admin' : data.rol || 'estudiante';

    if (data.rol !== rolActual || !data.cursosInscritos) {
      await setDoc(
        userRef,
        { rol: rolActual, cursosInscritos: data.cursosInscritos || [] },
        { merge: true }
      );
    }

    return {
      uid,
      email: data.email || email,
      nombre: data.nombre || nombre || '',
      rol: rolActual,
      cursosInscritos: data.cursosInscritos || []
    };
  }

  const nuevoPerfil: UserProfile = {
    uid,
    email,
    nombre: nombre || '',
    rol: esAdmin ? 'admin' : 'estudiante',
    cursosInscritos: []
  };

  await setDoc(userRef, {
    ...nuevoPerfil,
    createdAt: serverTimestamp()
  });

  return nuevoPerfil;
}

export async function ingresarConNombreYClave(
  identificador: string,
  claveOPassword: string
): Promise<UserProfile> {
  const nombreOriginal = identificador.trim();
  const emailBase = normalizarIdentificador(nombreOriginal);

  // 1. Acceso de Administrador
  if (ADMIN_EMAILS.includes(emailBase)) {
    const passwordAdmin =
      emailBase === 'administrador@clase.com' ? claveOPassword.trim().toLowerCase() : claveOPassword;
    try {
      const cred = await signInWithEmailAndPassword(auth, emailBase, passwordAdmin);
      return obtenerOCrearPerfilUsuario(cred.user.uid, emailBase, nombreOriginal);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (
        emailBase === 'administrador@clase.com' &&
        passwordAdmin === 'administrador' &&
        (code === 'auth/user-not-found' || code === 'auth/invalid-credential')
      ) {
        const cred = await createUserWithEmailAndPassword(auth, emailBase, 'administrador');
        return obtenerOCrearPerfilUsuario(cred.user.uid, emailBase, 'Administrador');
      }
      throw new Error('Clave de administrador incorrecta.', { cause: err });
    }
  }

  // 2. Acceso nominado de Profesor o Estudiante mediante Clave única
  const claveLimpia = claveOPassword.trim().toUpperCase();
  if (!claveLimpia) {
    throw new Error('Debes ingresar tu clave de acceso.');
  }

  const claveSlug = claveLimpia.toLowerCase().replace(/[^a-z0-9]+/g, '');
  const email = `acceso.${claveSlug}@${DOMINIO_INTERNO}`;
  const passwordAuth = derivarPasswordDesdeClave(claveSlug);

  let esCuentaNueva = false;
  let userCred;

  try {
    userCred = await signInWithEmailAndPassword(auth, email, passwordAuth);
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    if (
      code === 'auth/user-not-found' ||
      code === 'auth/invalid-credential' ||
      code === 'auth/wrong-password'
    ) {
      userCred = await createUserWithEmailAndPassword(auth, email, passwordAuth);
      esCuentaNueva = true;
    } else {
      throw err;
    }
  }

  const uid = userCred.user.uid;
  const userRef = doc(db, 'usuarios', uid);

  // 3. Validar si corresponde a una Clave de Profesor activa
  const qProf = query(
    collection(db, 'clavesDocentes'),
    where('clave', '==', claveLimpia),
    where('activa', '==', true)
  );
  const snapProf = await getDocs(qProf);

  if (!snapProf.empty) {
    const claveDoc = snapProf.docs[0];
    const nombreDocente = nombreOriginal || (claveDoc.data().etiqueta as string) || 'Docente';

    await updateDoc(doc(db, 'clavesDocentes', claveDoc.id), {
      usadaPor: arrayUnion(nombreDocente)
    });

    const perfilProfesor: UserProfile = {
      uid,
      email,
      nombre: nombreDocente,
      rol: 'profesor',
      cursosInscritos: []
    };

    await setDoc(userRef, { ...perfilProfesor, createdAt: serverTimestamp() }, { merge: true });
    return perfilProfesor;
  }

  // 4. Validar si corresponde a un Estudiante autorizado activo
  const qEst = query(
    collection(db, 'estudiantesAutorizados'),
    where('clave', '==', claveLimpia),
    where('activa', '==', true)
  );
  const snapEst = await getDocs(qEst);

  if (!snapEst.empty) {
    const fichaDoc = snapEst.docs[0];
    const ficha = fichaDoc.data() as { cursoId: string; nombre: string };

    await Promise.all([
      updateDoc(doc(db, 'estudiantesAutorizados', fichaDoc.id), { uidVinculado: uid }),
      updateDoc(doc(db, 'cursos', ficha.cursoId), { estudiantes: arrayUnion(uid) }),
      setDoc(
        userRef,
        {
          uid,
          email,
          nombre: ficha.nombre || nombreOriginal,
          rol: 'estudiante',
          cursosInscritos: arrayUnion(ficha.cursoId),
          createdAt: serverTimestamp()
        },
        { merge: true }
      )
    ]);

    return {
      uid,
      email,
      nombre: ficha.nombre || nombreOriginal,
      rol: 'estudiante',
      cursosInscritos: [ficha.cursoId]
    };
  }

  // 5. Si la clave no existe o está desactivada, rechazar acceso
  if (esCuentaNueva) {
    await deleteUser(userCred.user);
  } else {
    await signOut(auth);
  }

  throw new Error('Clave inválida o desactivada. Verifica el código con tu profesor o administrador.');
}