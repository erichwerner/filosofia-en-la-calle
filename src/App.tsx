import { useState, useEffect } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './services/firebase';
import { useAppStore } from './store';
import { CHAPTER_NODES } from './data/chapters';
import {
  obtenerBorradorDeNube,
  guardarBorradorEnNube,
  obtenerMisDebates,
  type Borrador
} from './services/dbService';
import { obtenerOCrearPerfilUsuario, type UserProfile } from './services/habitatService';
import type { DebateMessage } from './components/agora/ChatAgora';

import Login from './components/Login';
import Inicio from './components/Inicio';
import SelectorCapitulos from './components/SelectorCapitulos';
import ReflexionPrevia from './components/ReflexionPrevia';
import VistaLecturaAgora from './components/VistaLecturaAgora';
import PanelDocente from './components/habitat/PanelDocente';

export default function PhilosophyChatApp() {
  const stage = useAppStore((state) => state.stage);
  const selectedChapterId = useAppStore((state) => state.selectedChapterId);
  const chapterReflection = useAppStore((state) => state.chapterReflection);
  const sessionName = useAppStore((state) => state.sessionName);
  const resetFlow = useAppStore((state) => state.resetFlow);
  const user = useAppStore((state) => state.user);
  const setUser = useAppStore((state) => state.setUser);

  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [modoEstudianteDocente, setModoEstudianteDocente] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [hasRestored, setHasRestored] = useState(false);
  const [borradorInicial, setBorradorInicial] = useState<Borrador | null>(null);

  const esDocenteOAdmin = userProfile?.rol === 'admin' || userProfile?.rol === 'profesor';
  const mostrarPanelDocente = Boolean(esDocenteOAdmin && !modoEstudianteDocente);
  const enFlujoEstudiante = Boolean(userProfile && !mostrarPanelDocente);

  // Para estudiantes reales, una vez elegido un capítulo no pueden volver a elegir otro
  const capituloBloqueadoId = !esDocenteOAdmin ? borradorInicial?.selectedChapterId || null : null;
  const chapterIdEfectivo = capituloBloqueadoId || selectedChapterId;
  const capituloActual = CHAPTER_NODES.find((c) => c.id === chapterIdEfectivo);

  // Sesión de Firebase
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser({ uid: currentUser.uid, email: currentUser.email });
      } else {
        setUser(null);
        setUserProfile(null);
        setModoEstudianteDocente(false);
        setBorradorInicial(null);
        setHasRestored(false);
      }
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, [setUser]);

  // Carga de perfil al recargar página (sin interferir durante el login activo)
  useEffect(() => {
    const cargarPerfil = async () => {
      if (!user || !isAuthReady || isLoggingIn || userProfile?.uid === user.uid) return;
      setIsLoadingProfile(true);
      try {
        const perfil = await obtenerOCrearPerfilUsuario(user.uid, user.email || '');
        setUserProfile(perfil);
      } catch (error) {
        console.error('Error al cargar perfil de usuario:', error);
      } finally {
        setIsLoadingProfile(false);
      }
    };
    cargarPerfil();
  }, [user, isAuthReady, isLoggingIn, userProfile?.uid]);

  // Recuperación de progreso guardado del estudiante
  useEffect(() => {
    const recuperarTrabajo = async () => {
      if (!user || !isAuthReady || !enFlujoEstudiante) return;
      setIsRestoring(true);
      try {
        let trabajoGuardado: Borrador | null = await obtenerBorradorDeNube();

        if (!trabajoGuardado) {
          const misDebates = await obtenerMisDebates();
          if (misDebates && misDebates.length > 0) {
            const ultimo = misDebates[0];
            trabajoGuardado = {
              stage: 'leer',
              selectedChapterId: ultimo.capituloId,
              chapterReflection: ultimo.reflexion,
              sessionName: ultimo.nombreSesion,
              turnos: ultimo.turnos as DebateMessage[],
              showChat: true,
              isClosing: !!ultimo.conclusion,
              conclusion: ultimo.conclusion || '',
              savedNotes: ultimo.savedNotes || []
            } as Borrador;
          }
        }

        if (trabajoGuardado && trabajoGuardado.selectedChapterId) {
          const hasTurns = Boolean(trabajoGuardado.turnos && trabajoGuardado.turnos.length > 0);
          setBorradorInicial(trabajoGuardado);
          useAppStore.setState({
            stage: (hasTurns
              ? 'leer'
              : trabajoGuardado.stage === 'inicio' || trabajoGuardado.stage === 'seleccionar'
                ? 'reflexionar'
                : trabajoGuardado.stage || 'reflexionar') as 'inicio' | 'seleccionar' | 'reflexionar' | 'leer',
            selectedChapterId: trabajoGuardado.selectedChapterId,
            chapterReflection: trabajoGuardado.chapterReflection || '',
            sessionName: trabajoGuardado.sessionName || ''
          });
        }
      } catch (error) {
        console.error('Error al recuperar el trabajo:', error);
      } finally {
        setIsRestoring(false);
        setHasRestored(true);
      }
    };
    recuperarTrabajo();
  }, [user, isAuthReady, enFlujoEstudiante]);

  // Autoguardado de la etapa preconceptual SIN sobrescribir turnos ni apuntes previos
  useEffect(() => {
    if (
      !user ||
      !enFlujoEstudiante ||
      !isAuthReady ||
      isRestoring ||
      !hasRestored ||
      stage !== 'reflexionar' ||
      !chapterIdEfectivo
    ) {
      return;
    }

    const mismoCapitulo = borradorInicial?.selectedChapterId === chapterIdEfectivo;
    const borradorActualizado: Borrador = {
      stage: 'reflexionar',
      selectedChapterId: chapterIdEfectivo,
      chapterReflection,
      sessionName,
      turnos: mismoCapitulo ? borradorInicial?.turnos || [] : [],
      showChat: mismoCapitulo ? Boolean(borradorInicial?.showChat) : false,
      isClosing: mismoCapitulo ? Boolean(borradorInicial?.isClosing) : false,
      conclusion: mismoCapitulo ? borradorInicial?.conclusion || '' : '',
      savedNotes: mismoCapitulo ? borradorInicial?.savedNotes || [] : []
    };

    guardarBorradorEnNube(borradorActualizado).then(() => {
      if (!mismoCapitulo || borradorInicial?.chapterReflection !== chapterReflection) {
        setBorradorInicial(borradorActualizado);
      }
    });
  }, [
    stage,
    chapterIdEfectivo,
    chapterReflection,
    sessionName,
    user,
    enFlujoEstudiante,
    isAuthReady,
    isRestoring,
    hasRestored,
    borradorInicial
  ]);

  const handleCerrarSesion = async () => {
    await signOut(auth);
    resetFlow();
    setUserProfile(null);
    setModoEstudianteDocente(false);
    setBorradorInicial(null);
    setHasRestored(false);
  };

  if (!isAuthReady || (!isLoggingIn && isLoadingProfile)) {
    return (
      <div className="flex h-screen items-center justify-center bg-parchment font-serif text-ink">
        <p className="animate-pulse">Despertando a los filósofos...</p>
      </div>
    );
  }

  if (!user || isLoggingIn) {
    return (
      <div
        className="flex h-screen items-center justify-center bg-cover bg-center relative"
        style={{ backgroundImage: "url('/filosofía en la calle imagen.png')" }}
      >
        <div className="absolute inset-0 bg-ink/45 z-0"></div>
        <div className="relative z-10 w-full flex justify-center">
          <Login
            onAuthStart={() => setIsLoggingIn(true)}
            onAuthEnd={() => setIsLoggingIn(false)}
            onLoginSuccess={(perfil) => {
              setUserProfile(perfil);
              setIsLoggingIn(false);
            }}
          />
        </div>
      </div>
    );
  }

  if (isRestoring) {
    return (
      <div className="flex h-screen items-center justify-center bg-parchment font-serif text-ink">
        <p className="animate-pulse tracking-widest uppercase text-sm">
          Recuperando tu progreso en el Ágora...
        </p>
      </div>
    );
  }

  // Si el estudiante ya eligió capítulo y пытается volver a 'seleccionar', lo mantenemos en 'reflexionar'
  const stageEfectivo =
    capituloBloqueadoId && stage === 'seleccionar' ? 'reflexionar' : stage;

  return (
    <div
      className="flex h-screen font-sans overflow-hidden bg-cover bg-center relative"
      style={{ backgroundImage: "url('/filosofía en la calle imagen.png')" }}
    >
      <div
        className={`absolute inset-0 transition-colors duration-1000 z-0 ${
          enFlujoEstudiante && stageEfectivo === 'inicio'
            ? 'bg-ink/75 backdrop-blur-[2px]'
            : 'bg-parchment/85 backdrop-blur-[4px]'
        }`}
      ></div>

      <div className="relative z-10 w-full h-full flex flex-col">
        <div className="absolute top-4 right-8 z-40 flex items-center gap-3 text-xs font-sans tracking-widest uppercase">
          {esDocenteOAdmin && modoEstudianteDocente && (
            <button
              onClick={() => setModoEstudianteDocente(false)}
              className="text-ink hover:text-crimson transition-colors bg-amber-100/90 px-3 py-1 rounded-sm shadow-sm border border-amber-300 font-bold"
            >
              Volver al Panel Docente
            </button>
          )}
          <span className="text-stone-500 bg-white/80 px-3 py-1 rounded-sm shadow-sm">
            {userProfile?.nombre || user.email}
          </span>
          <button
            onClick={handleCerrarSesion}
            className="text-crimson hover:text-stone-800 transition-colors bg-white/80 px-3 py-1 rounded-sm shadow-sm border border-stone-200"
          >
            Cerrar Sesión
          </button>
        </div>

        {mostrarPanelDocente && userProfile && (
          <PanelDocente
            perfil={userProfile}
            onEntrarComoEstudiante={() => setModoEstudianteDocente(true)}
          />
        )}

        {enFlujoEstudiante && (
          <>
            {stageEfectivo === 'inicio' && <Inicio />}
            {stageEfectivo === 'seleccionar' && (
              <div className="flex-1 overflow-y-auto w-full">
                <SelectorCapitulos />
              </div>
            )}
            {stageEfectivo === 'reflexionar' && capituloActual && (
              <div className="flex-1 overflow-y-auto w-full">
                <ReflexionPrevia capitulo={capituloActual} />
              </div>
            )}
            {stageEfectivo === 'leer' && capituloActual && (
              <VistaLecturaAgora
                key={capituloActual.id}
                capituloActual={capituloActual}
                borradorInicial={borradorInicial}
                onCambiarCapitulo={() => {
                  if (capituloBloqueadoId) {
                    alert('Ya elegiste este capítulo. Si necesitas cambiarlo, solicítalo a tu profesor.');
                    return;
                  }
                  setBorradorInicial(null);
                  resetFlow();
                }}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}