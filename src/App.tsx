import { useState, useEffect, lazy, Suspense } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './services/firebase';
import { useAppStore } from './store';
import { CHAPTER_NODES } from './data/chapters';
import {
  obtenerBorradorDeNube,
  guardarBorradorEnNube,
  obtenerMisDebates,
  type Borrador,
  type MensajeDebate
} from './services/dbService';
import { obtenerOCrearPerfilUsuario, type UserProfile } from './services/habitatService';

import Login from './components/Login';
import Inicio from './components/Inicio';
import EscenaEjes from './components/EscenaEjes';
import ReflexionPrevia from './components/ReflexionPrevia';
import VistaLecturaAgora from './components/VistaLecturaAgora';

const PanelDocente = lazy(() => import('./components/habitat/PanelDocente'));

interface TrabajoAlterno {
  id: string;
  fecha: string;
  capituloId: string;
  tituloCapitulo: string;
  borrador: Borrador;
}

const getStorageKeyAlternos = (uid: string) => `filosofia_trabajos_alternos_${uid}`;
const DEBOUNCE_BORRADOR_MS = 700;
const VIDEO_FONDO_SRC = '/imagenes/escena_urbana.mp4';

const obtenerTituloCapitulo = (capituloId: string): string => {
  const cap = CHAPTER_NODES.find((c) => c.id === capituloId) as
    | { id: string; titulo?: string; title?: string }
    | undefined;
  return cap?.titulo || cap?.title || capituloId;
};

const aplicarVelocidadLenta = (el: HTMLVideoElement | null) => {
  if (!el) return;
  try {
    el.playbackRate = 0.25;
    if (el.playbackRate < 0.25 || Number.isNaN(el.playbackRate)) {
      el.playbackRate = 0.5;
    }
  } catch {
    el.playbackRate = 0.5;
  }
};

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

  // Estado para trabajos alternos
  const [trabajosAlternos, setTrabajosAlternos] = useState<TrabajoAlterno[]>([]);
  const [mostrarModalAlternos, setMostrarModalAlternos] = useState(false);
  const [errorAlternos, setErrorAlternos] = useState('');

  const esDocenteOAdmin = userProfile?.rol === 'admin' || userProfile?.rol === 'profesor';
  const mostrarPanelDocente = Boolean(esDocenteOAdmin && !modoEstudianteDocente);
  const enFlujoEstudiante = Boolean(userProfile && !mostrarPanelDocente);

  const capituloBloqueadoId = !esDocenteOAdmin ? borradorInicial?.selectedChapterId || null : null;
  const chapterIdEfectivo = capituloBloqueadoId || selectedChapterId;
  const capituloActual = CHAPTER_NODES.find((c) => c.id === chapterIdEfectivo);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser({ uid: currentUser.uid, email: currentUser.email });
        try {
          const raw = localStorage.getItem(getStorageKeyAlternos(currentUser.uid));
          setTrabajosAlternos(raw ? (JSON.parse(raw) as TrabajoAlterno[]) : []);
        } catch {
          setTrabajosAlternos([]);
        }
      } else {
        setUser(null);
        setUserProfile(null);
        setModoEstudianteDocente(false);
        setBorradorInicial(null);
        setHasRestored(false);
        setTrabajosAlternos([]);
        setMostrarModalAlternos(false);
        setErrorAlternos('');
      }
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, [setUser]);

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

  useEffect(() => {
    const recuperarTrabajo = async () => {
      if (!user || !isAuthReady || !enFlujoEstudiante) return;
      setIsRestoring(true);
      try {
        let trabajoGuardado: Borrador | null = await obtenerBorradorDeNube();

        if (!trabajoGuardado || !trabajoGuardado.selectedChapterId) {
          const misDebates = await obtenerMisDebates();
          if (misDebates && misDebates.length > 0 && !trabajoGuardado) {
            const ultimo = misDebates[0];
            trabajoGuardado = {
              stage: 'leer',
              selectedChapterId: ultimo.capituloId,
              chapterReflection: ultimo.reflexion,
              sessionName: ultimo.nombreSesion,
              turnos: ultimo.turnos as MensajeDebate[],
              showChat: true,
              isClosing: !!ultimo.conclusion,
              conclusion: ultimo.conclusion || '',
              savedNotes: ultimo.savedNotes || []
            };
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
                : trabajoGuardado.stage || 'reflexionar') as
              | 'inicio'
              | 'seleccionar'
              | 'reflexionar'
              | 'leer',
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
    if (mismoCapitulo && borradorInicial?.chapterReflection === chapterReflection) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      const borradorActualizado: Borrador = {
        stage: 'reflexionar',
        selectedChapterId: chapterIdEfectivo,
        chapterReflection,
        sessionName,
        turnos: mismoCapitulo ? borradorInicial?.turnos || [] : [],
        showChat: mismoCapitulo ? Boolean(borradorInicial?.showChat) : false,
        isClosing: mismoCapitulo ? Boolean(borradorInicial?.isClosing) : false,
        conclusion: mismoCapitulo ? borradorInicial?.conclusion || '' : '',
        savedNotes: mismoCapitulo ? borradorInicial?.savedNotes || [] : [],
        porcentajePreconceptual: mismoCapitulo
          ? borradorInicial?.porcentajePreconceptual
          : undefined,
        origenEvaluacionPreconceptual: mismoCapitulo
          ? borradorInicial?.origenEvaluacionPreconceptual
          : undefined
      };

      guardarBorradorEnNube(borradorActualizado).then(() => {
        setBorradorInicial(borradorActualizado);
      });
    }, DEBOUNCE_BORRADOR_MS);

    return () => window.clearTimeout(timeoutId);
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

  const uid = user?.uid;

  const persistirAlternos = (lista: TrabajoAlterno[]) => {
    if (!uid) return;
    setTrabajosAlternos(lista);
    localStorage.setItem(getStorageKeyAlternos(uid), JSON.stringify(lista));
  };

  const handleNuevoRecorrido = async () => {
    if (!user) return;
    const confirmar = window.confirm(
      '¿Quieres guardar tu recorrido actual como un trabajo alterno y comenzar uno nuevo desde cero?'
    );
    if (!confirmar) return;

    setErrorAlternos('');
    try {
      const borradorNube = await obtenerBorradorDeNube();
      const borradorBase: Borrador | null =
        borradorNube && borradorNube.selectedChapterId
          ? borradorNube
          : chapterIdEfectivo
            ? {
                stage,
                selectedChapterId: chapterIdEfectivo,
                chapterReflection,
                sessionName,
                turnos: borradorInicial?.turnos || [],
                showChat: Boolean(borradorInicial?.showChat),
                isClosing: Boolean(borradorInicial?.isClosing),
                conclusion: borradorInicial?.conclusion || '',
                savedNotes: borradorInicial?.savedNotes || [],
                porcentajePreconceptual: borradorInicial?.porcentajePreconceptual,
                origenEvaluacionPreconceptual: borradorInicial?.origenEvaluacionPreconceptual
              }
            : null;

      if (borradorBase && borradorBase.selectedChapterId) {
        const nuevoAlterno: TrabajoAlterno = {
          id: `alt-${Date.now()}`,
          fecha: new Date().toLocaleString('es-CL', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          }),
          capituloId: borradorBase.selectedChapterId,
          tituloCapitulo: obtenerTituloCapitulo(borradorBase.selectedChapterId),
          borrador: borradorBase
        };
        persistirAlternos([nuevoAlterno, ...trabajosAlternos]);
      }

      const borradorVacio: Borrador = {
        stage: 'seleccionar',
        selectedChapterId: '',
        chapterReflection: '',
        sessionName: '',
        turnos: [],
        showChat: false,
        isClosing: false,
        conclusion: '',
        savedNotes: []
      };
      await guardarBorradorEnNube(borradorVacio);

      setBorradorInicial(null);
      resetFlow();
      useAppStore.setState({
        stage: 'seleccionar',
        selectedChapterId: null,
        chapterReflection: '',
        sessionName: ''
      });
    } catch (error) {
      console.error('Error al guardar trabajo alterno:', error);
      setErrorAlternos('No se pudo guardar el trabajo alterno. Intenta nuevamente.');
    }
  };

  const handleRetomarAlterno = async (alterno: TrabajoAlterno) => {
    const confirmar = window.confirm(
      `¿Quieres retomar "${alterno.tituloCapitulo}" (${alterno.fecha})? Tu recorrido actual se guardará en trabajos alternos si tiene avance.`
    );
    if (!confirmar) return;

    setErrorAlternos('');
    try {
      let listaActualizada = trabajosAlternos.filter((t) => t.id !== alterno.id);

      const borradorNube = await obtenerBorradorDeNube();
      if (borradorNube && borradorNube.selectedChapterId) {
        const respaldoActual: TrabajoAlterno = {
          id: `alt-${Date.now()}`,
          fecha: new Date().toLocaleString('es-CL', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          }),
          capituloId: borradorNube.selectedChapterId,
          tituloCapitulo: obtenerTituloCapitulo(borradorNube.selectedChapterId),
          borrador: borradorNube
        };
        listaActualizada = [respaldoActual, ...listaActualizada];
      }

      persistirAlternos(listaActualizada);

      const borradorARestaurar = alterno.borrador;
      await guardarBorradorEnNube(borradorARestaurar);
      setBorradorInicial(borradorARestaurar);

      const hasTurns = Boolean(borradorARestaurar.turnos && borradorARestaurar.turnos.length > 0);
      useAppStore.setState({
        stage: (hasTurns
          ? 'leer'
          : borradorARestaurar.stage === 'inicio' || borradorARestaurar.stage === 'seleccionar'
            ? 'reflexionar'
            : borradorARestaurar.stage || 'reflexionar') as
          | 'inicio'
          | 'seleccionar'
          | 'reflexionar'
          | 'leer',
        selectedChapterId: borradorARestaurar.selectedChapterId,
        chapterReflection: borradorARestaurar.chapterReflection || '',
        sessionName: borradorARestaurar.sessionName || ''
      });

      setMostrarModalAlternos(false);
    } catch (error) {
      console.error('Error al retomar trabajo alterno:', error);
      setErrorAlternos('No se pudo retomar el trabajo alterno.');
    }
  };

  const handleEliminarAlterno = (id: string) => {
    if (!window.confirm('¿Eliminar este trabajo alterno de forma permanente?')) return;
    persistirAlternos(trabajosAlternos.filter((t) => t.id !== id));
  };

  const handleCerrarSesion = async () => {
    await signOut(auth);
    resetFlow();
    setUserProfile(null);
    setModoEstudianteDocente(false);
    setBorradorInicial(null);
    setHasRestored(false);
    setMostrarModalAlternos(false);
    setErrorAlternos('');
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

  const stageEfectivo =
    capituloBloqueadoId && stage === 'seleccionar' ? 'reflexionar' : stage;

  const mostrarEscenaFondo =
    enFlujoEstudiante &&
    (stageEfectivo === 'seleccionar' || stageEfectivo === 'reflexionar');

  return (
    <div
      className="flex h-screen font-sans overflow-hidden bg-cover bg-center relative"
      style={
        mostrarEscenaFondo
          ? undefined
          : { backgroundImage: "url('/filosofía en la calle imagen.png')" }
      }
    >
      {mostrarEscenaFondo && (
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-stone-950">
          <video
            src={VIDEO_FONDO_SRC}
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            onLoadedMetadata={(e) => aplicarVelocidadLenta(e.currentTarget)}
            onPlay={(e) => aplicarVelocidadLenta(e.currentTarget)}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950/60 via-slate-950/15 to-stone-950/35" />
        </div>
      )}

      <div
        className={`absolute inset-0 transition-colors duration-150 z-0 ${
          mostrarEscenaFondo
            ? 'bg-transparent'
            : enFlujoEstudiante && stageEfectivo === 'inicio'
              ? 'bg-ink/75 backdrop-blur-[2px]'
              : 'bg-parchment/85 backdrop-blur-[4px]'
        }`}
      ></div>

      <div className="relative z-10 w-full h-full flex flex-col">
        <div className="absolute top-4 right-8 z-40 flex flex-wrap items-center justify-end gap-2.5 text-xs font-sans tracking-widest uppercase">
          {esDocenteOAdmin && modoEstudianteDocente && (
            <button
              type="button"
              onClick={() => setModoEstudianteDocente(false)}
              className="text-ink hover:text-crimson transition-colors bg-amber-100/90 px-3 py-1 rounded-sm shadow-sm border border-amber-300 font-bold"
            >
              Volver al Panel Docente
            </button>
          )}

          {enFlujoEstudiante && trabajosAlternos.length > 0 && (
            <button
              type="button"
              onClick={() => setMostrarModalAlternos(true)}
              className="text-stone-700 hover:text-ink transition-colors bg-white/90 px-3 py-1 rounded-sm shadow-sm border border-stone-300 font-semibold"
              title="Ver o retomar recorridos guardados"
            >
              Alternos ({trabajosAlternos.length})
            </button>
          )}

          {enFlujoEstudiante &&
            capituloActual &&
            (stageEfectivo === 'reflexionar' || stageEfectivo === 'leer') && (
              <button
                type="button"
                onClick={handleNuevoRecorrido}
                className="text-amber-900 hover:bg-amber-100 transition-colors bg-amber-50/95 px-3 py-1 rounded-sm shadow-sm border border-amber-300 font-semibold"
                title="Guarda este avance como trabajo alterno y comienza otro recorrido"
              >
                Nuevo recorrido
              </button>
            )}

          <span className="text-stone-500 bg-white/80 px-3 py-1 rounded-sm shadow-sm">
            {userProfile?.nombre || user.email}
          </span>
          <button
            type="button"
            onClick={handleCerrarSesion}
            className="text-crimson hover:text-stone-800 transition-colors bg-white/80 px-3 py-1 rounded-sm shadow-sm border border-stone-200"
          >
            Cerrar Sesión
          </button>
        </div>

        {errorAlternos && (
          <div
            role="alert"
            className="fixed bottom-4 right-8 z-50 bg-white border border-crimson text-crimson text-xs font-sans px-4 py-2.5 rounded-sm shadow-md"
          >
            {errorAlternos}
          </div>
        )}

        {mostrarPanelDocente && userProfile && (
          <Suspense
            fallback={
              <div className="flex-1 flex items-center justify-center bg-parchment/80 font-serif text-ink">
                <p className="animate-pulse">Cargando Panel Docente...</p>
              </div>
            }
          >
            <PanelDocente
              perfil={userProfile}
              onEntrarComoEstudiante={() => setModoEstudianteDocente(true)}
            />
          </Suspense>
        )}

        {enFlujoEstudiante && (
          <>
            {stageEfectivo === 'inicio' && <Inicio />}
            {stageEfectivo === 'seleccionar' && (
              <div className="flex-1 overflow-y-auto w-full">
                <EscenaEjes />
              </div>
            )}
            {stageEfectivo === 'reflexionar' && capituloActual && (
              <div className="flex-1 overflow-y-auto w-full">
                <ReflexionPrevia capitulo={capituloActual} />
              </div>
            )}
            {stageEfectivo === 'leer' && capituloActual && (
              <VistaLecturaAgora
                key={`${stageEfectivo}-${capituloActual.id}`}
                capituloActual={capituloActual}
                borradorInicial={borradorInicial}
                onCambiarCapitulo={handleNuevoRecorrido}
              />
            )}
          </>
        )}
      </div>

      {/* Modal de Trabajos Alternos */}
      {mostrarModalAlternos && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 backdrop-blur-xs p-4">
          <div className="bg-parchment border border-stone-300 shadow-2xl rounded-sm max-w-lg w-full max-h-[80vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between bg-white/70">
              <div>
                <h3 className="font-display text-lg font-semibold text-ink">
                  Trabajos alternos guardados
                </h3>
                <p className="text-xs text-stone-500 font-sans mt-0.5">
                  Puedes retomar cualquiera de tus recorridos anteriores cuando quieras.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMostrarModalAlternos(false)}
                className="text-stone-400 hover:text-ink text-lg px-2"
                aria-label="Cerrar"
              >
                ✕
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex flex-col gap-3">
              {trabajosAlternos.length === 0 ? (
                <p className="text-sm text-stone-500 font-serif italic text-center py-6">
                  Aún no tienes trabajos alternos guardados.
                </p>
              ) : (
                trabajosAlternos.map((item) => {
                  const cantTurnos = item.borrador.turnos?.length || 0;
                  return (
                    <div
                      key={item.id}
                      className="bg-white border border-stone-200 rounded-sm p-4 shadow-xs flex flex-col gap-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="font-display font-medium text-ink text-sm">
                            {item.tituloCapitulo}
                          </h4>
                          <p className="text-[11px] text-stone-500 font-sans mt-0.5">
                            Guardado el {item.fecha} ·{' '}
                            {cantTurnos > 0
                              ? `${cantTurnos} ${cantTurnos === 1 ? 'ronda' : 'rondas'} en el Ágora`
                              : 'Reflexión previa'}
                          </p>
                        </div>
                      </div>

                      {item.borrador.chapterReflection && (
                        <p className="text-xs font-serif italic text-stone-600 line-clamp-2 border-l-2 border-stone-200 pl-2">
                          &ldquo;{item.borrador.chapterReflection}&rdquo;
                        </p>
                      )}

                      <div className="flex items-center justify-end gap-2 mt-1">
                        <button
                          type="button"
                          onClick={() => handleEliminarAlterno(item.id)}
                          className="text-[11px] uppercase tracking-wider font-sans text-stone-400 hover:text-crimson px-2 py-1"
                        >
                          Eliminar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRetomarAlterno(item)}
                          className="text-[11px] uppercase tracking-wider font-sans font-bold bg-ink text-parchment hover:bg-stone-800 px-3 py-1.5 rounded-sm transition-colors"
                        >
                          Retomar
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}