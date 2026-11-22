import { useState, useEffect, useRef } from 'react';
import type { FormEvent } from 'react';
import { useAppStore } from './store';
import { CHAPTER_NODES } from './data/chapters';
import { debatirConFilosofos, profundizarArgumento } from './services/geminiService';
import type { PhilosopherProfile } from './services/geminiService';
import { kantBase } from './filosofos/kantBase';
import { millBase } from './filosofos/millBase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './services/firebase';

import { guardarDebateEnNube, obtenerBorradorDeNube, guardarBorradorEnNube, eliminarBorradorDeNube, obtenerMisDebates, type Borrador } from './services/dbService';

import Login from './components/Login';
import LectorVoz from './components/LectorVoz';
import TextoEnriquecido from './components/TextoEnriquecido';
import ModalReferencia from './components/ModalReferencia';
import SelectorCapitulos from './components/SelectorCapitulos';
import ReflexionPrevia from './components/ReflexionPrevia';
import Inicio from './components/Inicio';
import type { TerminoGlosario } from './data/types';

import ChatAgora, { type DebateMessage } from './components/agora/ChatAgora';
import PanelRedaccion from './components/agora/PanelRedaccion';
import CierreDebate from './components/agora/CierreDebate';

const limpiarTextoIA = (texto: string) => texto ? texto.replace(/_/g, ' ').replace(/[*"«»]/g, '') : "";

export default function PhilosophyChatApp() {
  const stage = useAppStore((state) => state.stage);
  const selectedChapterId = useAppStore((state) => state.selectedChapterId);
  const resetFlow = useAppStore((state) => state.resetFlow);
  const chapterReflection = useAppStore((state) => state.chapterReflection);
  const user = useAppStore((state) => state.user);
  const setUser = useAppStore((state) => state.setUser);
  const sessionName = useAppStore((state) => state.sessionName);
  const setSessionName = useAppStore((state) => state.setSessionName);

  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [referenciaAbierta, setReferenciaAbierta] = useState<TerminoGlosario | null>(null);
  const [hasInitializedDebate, setHasInitializedDebate] = useState(false);
  const [debateTurns, setDebateTurns] = useState<DebateMessage[]>([]);
  const [deepeningId, setDeepeningId] = useState<string | null>(null);
  
  const [isClosing, setIsClosing] = useState(false);
  const [finalConclusion, setFinalConclusion] = useState('');

  // --- ESTADOS PARA LA DOBLE BITÁCORA RELACIONAL Y MODAL SORPRESA ---
  const [isCheckpoint1Passed, setIsCheckpoint1Passed] = useState(false);
  const [checkpoint1Text, setCheckpoint1Text] = useState('');
  
  const [isCheckpoint2Passed, setIsCheckpoint2Passed] = useState(false);
  const [checkpoint2Text, setCheckpoint2Text] = useState('');
  
  const [savedNotes, setSavedNotes] = useState<string[]>([]);
  const [activeModal, setActiveModal] = useState<1 | 2 | null>(null);

  // Sensores invisibles para disparar el asalto al scrollear
  const sentinel1Ref = useRef<HTMLDivElement | null>(null);
  const sentinel2Ref = useRef<HTMLDivElement | null>(null);
  
  // --- CONTROL DE RENDERIZADO AL CAMBIAR DE CAPÍTULO ---
  const [prevChapterId, setPrevChapterId] = useState(selectedChapterId);
  
  if (selectedChapterId !== prevChapterId) {
    setPrevChapterId(selectedChapterId);
    setIsCheckpoint1Passed(false);
    setIsCheckpoint2Passed(false);
    setCheckpoint1Text('');
    setCheckpoint2Text('');
    setSavedNotes([]);
    setActiveModal(null);
  }

  const philosopherLeft = kantBase as unknown as PhilosopherProfile;
  const philosopherRight = millBase as unknown as PhilosopherProfile;
  const capituloActual = CHAPTER_NODES.find(c => c.id === selectedChapterId);

  // --- DETECTOR DE SCROLL PARA EL ASALTO SORPRESA ---
  useEffect(() => {
    if (stage !== 'leer' || showChat) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            if (entry.target === sentinel1Ref.current && !isCheckpoint1Passed) {
              setActiveModal(1);
            } else if (entry.target === sentinel2Ref.current && isCheckpoint1Passed && !isCheckpoint2Passed) {
              setActiveModal(2);
            }
          }
        });
      },
      { threshold: 0.5 }
    );

    if (sentinel1Ref.current && !isCheckpoint1Passed) observer.observe(sentinel1Ref.current);
    if (sentinel2Ref.current && isCheckpoint1Passed && !isCheckpoint2Passed) observer.observe(sentinel2Ref.current);

    return () => observer.disconnect();
  }, [stage, showChat, isCheckpoint1Passed, isCheckpoint2Passed, selectedChapterId]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) setUser({ uid: currentUser.uid, email: currentUser.email });
      else setUser(null);
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, [setUser]);

  useEffect(() => {
    const recuperarTrabajo = async () => {
      if (user) {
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
                conclusion: ultimo.conclusion || ''
              } as Borrador;
            }
          }

          if (trabajoGuardado) {
            const hasTurns = trabajoGuardado.turnos && trabajoGuardado.turnos.length > 0;
            
            useAppStore.setState({
              stage: (hasTurns ? 'leer' : (trabajoGuardado.stage === 'inicio' ? 'leer' : (trabajoGuardado.stage || 'leer'))) as 'inicio' | 'seleccionar' | 'reflexionar' | 'leer',
              selectedChapterId: trabajoGuardado.selectedChapterId || null,
              chapterReflection: trabajoGuardado.chapterReflection || '',
              sessionName: trabajoGuardado.sessionName || ''
            });
            
            if (hasTurns) {
              setDebateTurns(trabajoGuardado.turnos);
              setHasInitializedDebate(true);
              setShowChat(true); 
              setIsCheckpoint1Passed(true);
              setIsCheckpoint2Passed(true);
            }
            setIsClosing(trabajoGuardado.isClosing || false);
            setFinalConclusion(trabajoGuardado.conclusion || '');
          }
        } catch (error) {
          console.error("Error al recuperar el trabajo:", error);
        } finally {
          setIsRestoring(false);
        }
      }
    };
    if (user && isAuthReady) recuperarTrabajo();
  }, [user, isAuthReady]);

  useEffect(() => {
    if (user && stage !== 'inicio' && isAuthReady && !isRestoring) {
      guardarBorradorEnNube({ stage, selectedChapterId, chapterReflection, sessionName, turnos: debateTurns, showChat, isClosing, conclusion: finalConclusion });
    }
  }, [stage, selectedChapterId, chapterReflection, sessionName, debateTurns, showChat, user, isAuthReady, isClosing, finalConclusion, isRestoring]);

  const handleCerrarSesion = async () => {
    await signOut(auth);
    resetFlow();
    setDebateTurns([]);
    setHasInitializedDebate(false);
    setShowChat(false);
    setIsClosing(false);
    setFinalConclusion('');
  };

  const handleGuardarEnNube = async () => {
    if (!sessionName.trim() || !finalConclusion.trim() || debateTurns.length === 0 || !capituloActual) return;
    setIsSaving(true);
    try {
      await guardarDebateEnNube({ nombreSesion: sessionName, capituloId: capituloActual.id, reflexion: chapterReflection, turnos: debateTurns, conclusion: finalConclusion });
      await eliminarBorradorDeNube();
      alert('¡Tu conclusión final ha sido enviada y guardada exitosamente!');
    } catch (error) {
      console.error(error);
      alert('Hubo un error al guardar tu debate. Intenta de nuevo.');
    } finally {
      setIsSaving(false);
    }
  };

  const formatearApuntesParaIA = () => {
    const notasValidas = savedNotes.filter(n => n && n.trim() !== '');
    if (notasValidas.length === 0) return "Ninguna conexión registrada.";
    if (notasValidas.length === 1) return `Conexión del estudiante durante lectura: ${notasValidas[0]}`;
    return `Conexiones del estudiante durante la lectura: 1) ${notasValidas[0]} | 2) ${notasValidas[1]}`;
  };

  const iniciarDebateAutomatico = async () => {
    if (hasInitializedDebate) return;
    const opinionX = chapterReflection && chapterReflection.trim() !== '' ? chapterReflection : "Sin postura inicial.";
    const apuntesCombinados = formatearApuntesParaIA();
    
    setHasInitializedDebate(true);
    setShowChat(true);
    setIsThinking(true);

    setDebateTurns([{ id: 'loading-initial', leftResponse: "Analizando tu postura...", studentIdea: opinionX, rightResponse: "Calculando consecuencias..." }]);

    try {
      const contexto = capituloActual ? `${capituloActual.title}: ${capituloActual.challenge}` : "Problema ético general.";
      const respuestas = await debatirConFilosofos(opinionX, opinionX, apuntesCombinados, philosopherLeft, philosopherRight, contexto, 1);
      
      if (respuestas.isEvaluable === false) {
        setDebateTurns([{ id: Date.now().toString(), leftResponse: respuestas.left, studentIdea: opinionX, rightResponse: respuestas.right }]);
      } else {
        setDebateTurns([{
          id: Date.now().toString(), leftResponse: limpiarTextoIA(respuestas.left), studentIdea: opinionX, rightResponse: limpiarTextoIA(respuestas.right), leftScore: respuestas.leftScore, rightScore: respuestas.rightScore
        }]);
      }
    } catch (error) {
      console.error(error);
      setDebateTurns([{ id: Date.now().toString(), leftResponse: "⚠️ Interferencia.", studentIdea: opinionX, rightResponse: "⚠️ Error del sistema. Reintenta." }]);
      setInputValue(opinionX);
    } finally { setIsThinking(false); }
  };

  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isThinking) return;

    const nuevaIdeaEstudiante = inputValue;
    const apuntesCombinados = formatearApuntesParaIA();
    
    setInputValue('');
    setIsThinking(true);
    const opinionX = chapterReflection && chapterReflection.trim() !== '' ? chapterReflection : "No hay reflexión inicial.";

    try {
      const contexto = capituloActual ? `${capituloActual.title}: ${capituloActual.challenge}` : "Problema ético general.";
      const respuestas = await debatirConFilosofos(nuevaIdeaEstudiante, opinionX, apuntesCombinados, philosopherLeft, philosopherRight, contexto, debateTurns.length + 1);
      
      if (respuestas.isEvaluable === false) {
        setDebateTurns(prev => [...prev, { id: Date.now().toString(), leftResponse: respuestas.left, studentIdea: nuevaIdeaEstudiante, rightResponse: respuestas.right }]);
      } else {
        setDebateTurns(prev => [...prev, {
          id: Date.now().toString(), leftResponse: limpiarTextoIA(respuestas.left), studentIdea: nuevaIdeaEstudiante, rightResponse: limpiarTextoIA(respuestas.right), leftScore: respuestas.leftScore, rightScore: respuestas.rightScore
        }]);
      }
    } catch (error) {
      console.error(error);
      setDebateTurns(prev => [...prev, { id: Date.now().toString(), leftResponse: "⚠️ Error.", studentIdea: nuevaIdeaEstudiante, rightResponse: "⚠️ Error." }]);
      setInputValue(nuevaIdeaEstudiante);
    } finally { setIsThinking(false); }
  };

  const handleProfundizar = async (turnId: string, side: 'left' | 'right', textoOriginal: string, filosofo: PhilosopherProfile) => {
    setDeepeningId(`${turnId}-${side}`);
    try {
      const textoProfundo = await profundizarArgumento(textoOriginal, filosofo);
      const textoLimpio = limpiarTextoIA(textoProfundo);
      setDebateTurns(prev => prev.map(turn => turn.id === turnId ? { ...turn, [side === 'left' ? 'leftResponse' : 'rightResponse']: `[Versión Profunda]: ${textoLimpio}` } : turn));
    } catch (error) { console.error(error); } 
    finally { setDeepeningId(null); }
  };

  const handleReiniciarTrabajo = () => {
    if (window.confirm("¿Estás seguro de querer iniciar un debate nuevo? Se borrará el actual en pantalla.")) {
      setDebateTurns([]); setHasInitializedDebate(false); setShowChat(false); setIsClosing(false); setFinalConclusion(''); resetFlow();
    }
  };
  
  const handleEliminarTurno = (turnId: string) => {
    if (window.confirm("¿Estás seguro de querer eliminar este turno? Podrás volver a formular tu respuesta para esta ronda.")) {
      setDebateTurns(prev => {
        const index = prev.findIndex(t => t.id === turnId);
        if (index !== -1) {
            const turn = prev[index];
            if (!turn.leftResponse.includes("⚠️ Filtro")) {
                setInputValue(turn.studentIdea);
            }
            return prev.slice(0, index);
        }
        return prev;
      });
      setIsClosing(false);
    }
  };

  const handleGuardarApunte1 = () => {
    if (checkpoint1Text.trim()) {
      setSavedNotes(prev => [checkpoint1Text.trim(), prev[1] || '']);
      setIsCheckpoint1Passed(true);
      setActiveModal(null);
    }
  };

  const handleGuardarApunte2 = () => {
    if (checkpoint2Text.trim()) {
      setSavedNotes(prev => [prev[0] || '', checkpoint2Text.trim()]);
      setIsCheckpoint2Passed(true);
      setActiveModal(null);
    }
  };

  // División del texto en 3 partes
  const paragraphs = capituloActual?.fullText?.split('\n') || [];
  const third = Math.max(1, Math.floor(paragraphs.length / 3));
  const part1 = paragraphs.slice(0, third);
  const part2 = paragraphs.slice(third, third * 2);
  const part3 = paragraphs.slice(third * 2);

  const canGoToAgora = isCheckpoint1Passed && isCheckpoint2Passed;

  if (!isAuthReady) return <div className="flex h-screen items-center justify-center bg-parchment font-serif text-ink"><p className="animate-pulse">Despertando a los filósofos...</p></div>;
  if (!user) return <div className="flex h-screen items-center justify-center bg-cover bg-center relative" style={{ backgroundImage: "url('/filosofía en la calle imagen.png')" }}><div className="absolute inset-0 bg-ink/80 backdrop-blur-sm z-0"></div><div className="relative z-10"><Login onLoginSuccess={() => {}} /></div></div>;
  
  if (isRestoring) return <div className="flex h-screen items-center justify-center bg-parchment font-serif text-ink"><p className="animate-pulse tracking-widest uppercase text-sm">Recuperando tu progreso en el Ágora...</p></div>;

  return (
    <div className="flex h-screen font-sans overflow-hidden bg-cover bg-center relative" style={{ backgroundImage: "url('/filosofía en la calle imagen.png')" }}>
      <div className={`absolute inset-0 transition-colors duration-1000 z-0 ${stage === 'inicio' ? 'bg-ink/75 backdrop-blur-[2px]' : 'bg-parchment/85 backdrop-blur-[4px]'}`}></div>
      
      <div className="relative z-10 w-full h-full flex flex-col">
        <div className="absolute top-4 right-8 z-40 flex items-center gap-4 text-xs font-sans tracking-widest uppercase">
          <span className="text-stone-500 bg-white/80 px-3 py-1 rounded-sm shadow-sm">{user.email}</span>
          <button onClick={handleCerrarSesion} className="text-crimson hover:text-stone-800 transition-colors bg-white/80 px-3 py-1 rounded-sm shadow-sm border border-stone-200">Cerrar Sesión</button>
        </div>

        {stage === 'inicio' && <Inicio />}
        {stage === 'seleccionar' && <SelectorCapitulos />}
        {stage === 'reflexionar' && capituloActual && <ReflexionPrevia capitulo={capituloActual} />}
        
        {stage === 'leer' && capituloActual && (
          <main className="flex flex-col relative flex-1 min-h-0 bg-parchment/95 shadow-2xl max-w-7xl mx-auto w-full border-x border-stone-300">
            <header className="px-8 py-6 lg:px-16 border-b border-stone-300/50 flex-shrink-0 bg-parchment z-10 relative flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
              <div>
                <button onClick={handleReiniciarTrabajo} className="mb-4 text-stone-500 hover:text-crimson transition-colors font-sans text-xs tracking-widest uppercase flex items-center gap-2 group">
                  <svg className="w-4 h-4 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg> Cambiar Capítulo
                </button>
                <span className="text-xs font-sans font-bold tracking-[0.15em] text-crimson uppercase mb-1 block">El Reto a Debatir</span>
                <h2 className="text-2xl lg:text-3xl font-display font-medium text-ink leading-tight text-balance">{capituloActual.challenge}</h2>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full lg:w-auto">
                <button 
                  disabled={!canGoToAgora && !showChat && !hasInitializedDebate}
                  onClick={() => { if (!showChat && !hasInitializedDebate) iniciarDebateAutomatico(); else setShowChat(!showChat); }} 
                  className={`px-6 py-3 border font-sans text-xs tracking-widest uppercase rounded-sm transition-colors shadow-sm flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed ${showChat ? 'border-crimson text-crimson hover:bg-crimson hover:text-white' : 'border-ink text-ink hover:bg-ink hover:text-parchment'}`}
                >
                  {showChat ? 'Volver a la Lectura' : 'Ir al Ágora (Debate)'}
                </button>
              </div>
            </header>

            <div className="flex-1 overflow-y-auto px-6 py-8 lg:px-12 scroll-smooth bg-white/50 flex flex-col relative">
              {!showChat ? (
                <div className="max-w-4xl mx-auto pb-16 animate-fade-in-up w-full">
                  {chapterReflection && (
                    <div className="mb-10 p-6 bg-parchment/50 border-l-4 border-crimson rounded-r-sm italic font-serif text-stone-700 shadow-sm max-w-3xl mx-auto whitespace-pre-line">
                      <span className="block font-sans text-xs font-bold tracking-widest uppercase text-crimson mb-2 not-italic">Tu postura preconceptual:</span>
                      {chapterReflection}
                    </div>
                  )}
                  
                  <div className="bg-white border border-stone-200 shadow-md p-8 lg:p-14 rounded-sm text-ink font-serif text-lg leading-loose relative max-w-3xl mx-auto">
                    {capituloActual.fullText && <LectorVoz texto={capituloActual.fullText} />}
                    <hr className="my-8 border-stone-200" />
                    
                    {/* TERCIO 1 */}
                    {part1.map((paragraph: string, idx: number) => (
                      <p key={`p1-${idx}`} className={paragraph.trim() === '' ? 'h-4' : 'mb-6 text-justify'}>
                        <TextoEnriquecido texto={paragraph} onTermClick={setReferenciaAbierta} />
                      </p>
                    ))}

                    {/* SENSOR INVISIBLE 1 (Dispara el Asalto 1 al llegar aquí) */}
                    {!isCheckpoint1Passed && <div ref={sentinel1Ref} className="h-8 w-full" />}

                    {/* POST-IT 1 (Margen editable) */}
                    {isCheckpoint1Passed && savedNotes[0] && (
                      <div className="lg:float-right lg:-mr-24 lg:ml-8 lg:w-64 my-6 p-5 bg-amber-50/95 border border-amber-200 border-l-4 border-l-amber-500 rounded-r-sm shadow-md relative animate-fade-in-up transform lg:rotate-2 hover:rotate-0 transition-transform z-10 group">
                        <div className="absolute -top-3 left-4 bg-amber-500 text-white text-[10px] uppercase tracking-widest font-bold px-3 py-1 rounded-sm shadow-sm">Apunte 1</div>
                        <button onClick={() => setActiveModal(1)} className="absolute top-2 right-2 p-1 text-amber-700 hover:text-amber-950 transition-colors opacity-60 group-hover:opacity-100" title="Editar apunte">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                        </button>
                        <p className="font-sans text-sm text-stone-800 italic mt-3 whitespace-pre-wrap leading-relaxed">
                          "{savedNotes[0]}"
                        </p>
                      </div>
                    )}

                    {/* TERCIO 2 (Solo se revela tras superar el Asalto 1) */}
                    {isCheckpoint1Passed && (
                      <div className="transition-all duration-700 animate-fade-in">
                        {part2.map((paragraph: string, idx: number) => (
                          <p key={`p2-${idx}`} className={paragraph.trim() === '' ? 'h-4' : 'mb-6 text-justify'}>
                            <TextoEnriquecido texto={paragraph} onTermClick={setReferenciaAbierta} />
                          </p>
                        ))}
                      </div>
                    )}

                    {/* SENSOR INVISIBLE 2 (Dispara el Asalto 2 al llegar aquí) */}
                    {isCheckpoint1Passed && !isCheckpoint2Passed && <div ref={sentinel2Ref} className="h-8 w-full" />}

                    {/* POST-IT 2 (Margen editable) */}
                    {isCheckpoint2Passed && savedNotes[1] && (
                      <div className="lg:float-right lg:-mr-24 lg:ml-8 lg:w-64 my-6 p-5 bg-orange-50/95 border border-orange-200 border-l-4 border-l-orange-500 rounded-r-sm shadow-md relative animate-fade-in-up transform lg:-rotate-1 hover:rotate-0 transition-transform z-10 group">
                        <div className="absolute -top-3 left-4 bg-orange-500 text-white text-[10px] uppercase tracking-widest font-bold px-3 py-1 rounded-sm shadow-sm">Paradoja</div>
                        <button onClick={() => setActiveModal(2)} className="absolute top-2 right-2 p-1 text-orange-700 hover:text-orange-950 transition-colors opacity-60 group-hover:opacity-100" title="Editar apunte">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                        </button>
                        <p className="font-sans text-sm text-stone-800 italic mt-3 whitespace-pre-wrap leading-relaxed">
                          "{savedNotes[1]}"
                        </p>
                      </div>
                    )}

                    {/* TERCIO 3 (Solo se revela tras superar el Asalto 2) */}
                    {isCheckpoint2Passed && (
                      <div className="transition-all duration-700 animate-fade-in mt-6 clear-both">
                        {part3.map((paragraph: string, idx: number) => (
                          <p key={`p3-${idx}`} className={paragraph.trim() === '' ? 'h-4' : 'mb-6 text-justify'}>
                            <TextoEnriquecido texto={paragraph} onTermClick={setReferenciaAbierta} />
                          </p>
                        ))}
                      </div>
                    )}

                  </div>
                </div>
              ) : (
                <div className="max-w-7xl mx-auto w-full flex flex-col flex-1">
                  <div className="flex-1">
                    <ChatAgora 
                      debateTurns={debateTurns} 
                      philosopherLeft={philosopherLeft} 
                      philosopherRight={philosopherRight} 
                      deepeningId={deepeningId} 
                      handleProfundizar={handleProfundizar} 
                      handleEliminarTurno={handleEliminarTurno} 
                    />
                  </div>
                  <div className="mt-4 lg:mt-8 bg-parchment border border-stone-300/50 p-6 lg:p-8 rounded-sm shadow-sm mb-12 flex flex-col items-center">
                    {!isClosing ? (
                      <PanelRedaccion inputValue={inputValue} setInputValue={setInputValue} isThinking={isThinking} handleSendMessage={handleSendMessage} debateTurnsLength={debateTurns.length} setIsClosing={setIsClosing} />
                    ) : (
                      <CierreDebate finalConclusion={finalConclusion} setFinalConclusion={setFinalConclusion} sessionName={sessionName} setSessionName={setSessionName} isSaving={isSaving} handleGuardarEnNube={handleGuardarEnNube} setIsClosing={setIsClosing} />
                    )}
                  </div>
                </div>
              )}
            </div>
          </main>
        )}
      </div>

      {/* --- MODAL CÁLIDO Y CENTRADO DEL ASALTO COGNITIVO --- */}
      {activeModal !== null && capituloActual && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/25 backdrop-blur-md animate-fade-in">
          <div className="bg-[#FDF8F0] border-2 border-amber-300/80 shadow-[0_25px_60px_-15px_rgba(120,53,15,0.25)] rounded-xl max-w-lg w-full p-8 relative animate-fade-in-up">
            
            {/* Botón cerrar solo disponible si ya se había respondido (modo edición) */}
            {((activeModal === 1 && isCheckpoint1Passed) || (activeModal === 2 && isCheckpoint2Passed)) && (
              <button
                onClick={() => setActiveModal(null)}
                className="absolute top-5 right-5 text-amber-800/50 hover:text-amber-900 transition-colors"
                title="Cancelar edición"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            )}

            <div className="flex items-center gap-3 mb-5">
              <span className="flex items-center justify-center w-9 h-9 rounded-full bg-amber-200/80 text-amber-900 font-serif font-bold text-lg shadow-inner">
                ?
              </span>
              <div>
                <span className="text-[10px] font-sans font-bold uppercase tracking-[0.2em] text-amber-700 block">
                  {activeModal === 1 ? 'Pausa para pensar' : 'Paradoja de la perspectiva'}
                </span>
                <h3 className="font-display text-xl text-stone-800 leading-tight">
                  Un segundo antes de seguir...
                </h3>
              </div>
            </div>

            <p className="font-serif text-lg text-stone-800 mb-6 leading-relaxed">
              {activeModal === 1
                ? (capituloActual.asalto1 || "¿Qué problema o grieta ves en la teoría que acabas de leer?")
                : (capituloActual.asalto2 || "¿En qué situación real esta regla moral resultaría contraproducente o poco ética para el bien humano?")
              }
            </p>

            <textarea
              autoFocus
              value={activeModal === 1 ? checkpoint1Text : checkpoint2Text}
              onChange={(e) => activeModal === 1 ? setCheckpoint1Text(e.target.value) : setCheckpoint2Text(e.target.value)}
              placeholder="Responde brevemente con lo que acabas de leer..."
              className="w-full bg-white/90 text-stone-800 border border-amber-200 rounded-lg p-4 text-base font-serif resize-none focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400 transition-all h-32 mb-5 shadow-inner placeholder-stone-400"
            />

            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-sans text-amber-800/70">
                Tu respuesta quedará guardada al margen.
              </span>
              <button
                onClick={activeModal === 1 ? handleGuardarApunte1 : handleGuardarApunte2}
                disabled={activeModal === 1 ? !checkpoint1Text.trim() : !checkpoint2Text.trim()}
                className="px-6 py-2.5 bg-amber-700 text-amber-50 font-sans font-semibold uppercase tracking-widest text-xs rounded-lg hover:bg-amber-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-md"
              >
                {((activeModal === 1 && isCheckpoint1Passed) || (activeModal === 2 && isCheckpoint2Passed))
                  ? 'Actualizar nota'
                  : 'Guardar y seguir'}
              </button>
            </div>
          </div>
        </div>
      )}

      {referenciaAbierta && <ModalReferencia data={referenciaAbierta} onClose={() => setReferenciaAbierta(null)} />}
    </div>
  );
}