// src/hooks/useLecturaAgora.ts
import { useState, useEffect, useRef, type FormEvent } from 'react';
import { useAppStore } from '../store';
import { CHAPTER_NODES, cargarTextoCapitulo } from '../data/chapters';
import {
  debatirConFilosofos,
  profundizarArgumento,
  type PhilosopherProfile
} from '../services/geminiService';
import { obtenerParejaCapitulo } from '../filosofos';
import {
  guardarDebateEnNube,
  guardarBorradorEnNube,
  eliminarBorradorDeNube,
  type Borrador
} from '../services/dbService';
import type { TerminoGlosario } from '../data/types';
import type { DebateMessage } from '../components/agora/ChatAgora';

export type Capitulo = (typeof CHAPTER_NODES)[number];

interface UseLecturaAgoraParams {
  capituloActual: Capitulo;
  borradorInicial: Borrador | null;
  onCambiarCapitulo: () => void;
}

const limpiarTextoIA = (texto: string) =>
  texto ? texto.replace(/_/g, ' ').replace(/[*"«»]/g, '') : '';

export function useLecturaAgora({
  capituloActual,
  borradorInicial,
  onCambiarCapitulo
}: UseLecturaAgoraParams) {
  const chapterReflection = useAppStore((state) => state.chapterReflection);
  const sessionName = useAppStore((state) => state.sessionName);
  const setSessionName = useAppStore((state) => state.setSessionName);

  const borradorCorresponde =
    borradorInicial && borradorInicial.selectedChapterId === capituloActual.id
      ? borradorInicial
      : null;
  const borradorId = borradorCorresponde?.selectedChapterId ?? null;
  const tieneTurnosGuardados = Boolean(
    borradorCorresponde?.turnos && borradorCorresponde.turnos.length > 0
  );
  const notasIniciales = borradorCorresponde?.savedNotes || [];

  const [textoCargado, setTextoCargado] = useState<string>('');
  const textoCapitulo = capituloActual.fullText || textoCargado;

  const [showChat, setShowChat] = useState<boolean>(() =>
    tieneTurnosGuardados ? true : Boolean(borradorCorresponde?.showChat)
  );
  const [inputValue, setInputValue] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [referenciaAbierta, setReferenciaAbierta] = useState<TerminoGlosario | null>(null);
  const [hasInitializedDebate, setHasInitializedDebate] = useState<boolean>(
    () => tieneTurnosGuardados
  );
  const [debateTurns, setDebateTurns] = useState<DebateMessage[]>(() =>
    tieneTurnosGuardados && borradorCorresponde ? borradorCorresponde.turnos : []
  );
  const [deepeningId, setDeepeningId] = useState<string | null>(null);

  const [isClosing, setIsClosing] = useState<boolean>(() =>
    Boolean(borradorCorresponde?.isClosing)
  );
  const [finalConclusion, setFinalConclusion] = useState<string>(
    () => borradorCorresponde?.conclusion || ''
  );

  const [savedNotes, setSavedNotes] = useState<string[]>(() => notasIniciales);
  const [isCheckpoint1Passed, setIsCheckpoint1Passed] = useState<boolean>(() =>
    tieneTurnosGuardados || Boolean(notasIniciales[0]?.trim())
  );
  const [checkpoint1Text, setCheckpoint1Text] = useState(() => notasIniciales[0] || '');
  const [isCheckpoint2Passed, setIsCheckpoint2Passed] = useState<boolean>(() =>
    tieneTurnosGuardados || Boolean(notasIniciales[1]?.trim())
  );
  const [checkpoint2Text, setCheckpoint2Text] = useState(() => notasIniciales[1] || '');
  const [activeModal, setActiveModal] = useState<1 | 2 | null>(null);

  const isFirstRender = useRef(true);
  const capituloAnteriorIdRef = useRef<string>(capituloActual.id);

  const { left: philosopherLeft, right: philosopherRight } = obtenerParejaCapitulo(
    capituloActual.id,
    {
      contextoCapitulo: capituloActual.title,
      retoCapitulo: capituloActual.challenge
    }
  );

  // Resincronizar estado local si cambia el capítulo o el borrador inicial correspondiente
  useEffect(() => {
    if (capituloAnteriorIdRef.current === capituloActual.id) return;
    capituloAnteriorIdRef.current = capituloActual.id;

    const nuevoBorrador =
      borradorInicial && borradorInicial.selectedChapterId === capituloActual.id
        ? borradorInicial
        : null;
    const nuevosTurnos = nuevoBorrador?.turnos || [];
    const nuevasNotas = nuevoBorrador?.savedNotes || [];
    const hayTurnos = nuevosTurnos.length > 0;

    setTextoCargado('');
    setShowChat(hayTurnos ? true : Boolean(nuevoBorrador?.showChat));
    setInputValue('');
    setIsThinking(false);
    setDeepeningId(null);
    setHasInitializedDebate(hayTurnos);
    setDebateTurns(nuevosTurnos);
    setIsClosing(Boolean(nuevoBorrador?.isClosing));
    setFinalConclusion(nuevoBorrador?.conclusion || '');
    setSavedNotes(nuevasNotas);
    setCheckpoint1Text(nuevasNotas[0] || '');
    setCheckpoint2Text(nuevasNotas[1] || '');
    setIsCheckpoint1Passed(hayTurnos || Boolean(nuevasNotas[0]?.trim()));
    setIsCheckpoint2Passed(hayTurnos || Boolean(nuevasNotas[1]?.trim()));
    setActiveModal(null);
    isFirstRender.current = true;
  }, [capituloActual.id, borradorInicial]);

  // Carga dinámica del texto del capítulo
  useEffect(() => {
    if (capituloActual.fullText) return;
    let activo = true;
    cargarTextoCapitulo(capituloActual.id).then((texto) => {
      if (activo) setTextoCargado(texto);
    });
    return () => {
      activo = false;
    };
  }, [capituloActual.id, capituloActual.fullText]);

  // Autoguardado del borrador en la nube
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      if (borradorId) return;
    }
    if (isThinking) return;

    const turnosValidos = debateTurns.filter((t) => t.id !== 'loading-initial');

    void guardarBorradorEnNube({
      stage: 'leer',
      selectedChapterId: capituloActual.id,
      chapterReflection,
      sessionName,
      turnos: turnosValidos,
      showChat,
      isClosing,
      conclusion: finalConclusion,
      savedNotes
    });
  }, [
    capituloActual.id,
    chapterReflection,
    sessionName,
    debateTurns,
    showChat,
    isClosing,
    finalConclusion,
    savedNotes,
    isThinking,
    borradorId
  ]);

  const formatearApuntesParaIA = () => {
    const notasValidas = savedNotes.filter((n) => n && n.trim() !== '');
    if (notasValidas.length === 0) return 'Ninguna conexión registrada.';
    if (notasValidas.length === 1) {
      return `Conexión del estudiante durante lectura: ${notasValidas[0]}`;
    }
    return `Conexiones del estudiante durante la lectura: ${notasValidas
      .map((n, i) => `${i + 1}) ${n}`)
      .join(' | ')}`;
  };

  const iniciarDebateAutomatico = async () => {
    if (hasInitializedDebate) return;
    const opinionX = chapterReflection?.trim() ? chapterReflection : 'Sin postura inicial.';
    const apuntesCombinados = formatearApuntesParaIA();

    setHasInitializedDebate(true);
    setShowChat(true);
    setIsThinking(true);

    setDebateTurns([
      {
        id: 'loading-initial',
        leftResponse: 'Analizando tu postura...',
        studentIdea: opinionX,
        rightResponse: 'Preparando objeción...'
      }
    ]);

    try {
      const contexto = `${capituloActual.title}: ${capituloActual.challenge}`;
      const respuestas = await debatirConFilosofos(
        opinionX,
        opinionX,
        apuntesCombinados,
        philosopherLeft,
        philosopherRight,
        contexto,
        1,
        []
      );

      setDebateTurns([
        {
          id: Date.now().toString(),
          leftResponse:
            respuestas.isEvaluable === false
              ? respuestas.left
              : limpiarTextoIA(respuestas.left),
          studentIdea: opinionX,
          rightResponse:
            respuestas.isEvaluable === false
              ? respuestas.right
              : limpiarTextoIA(respuestas.right),
          ...(respuestas.isEvaluable !== false && {
            leftScore: respuestas.leftScore,
            rightScore: respuestas.rightScore,
            leftFocus: respuestas.leftFocus,
            rightFocus: respuestas.rightFocus
          })
        }
      ]);
    } catch (error) {
      console.error(error);
      setDebateTurns([
        {
          id: Date.now().toString(),
          leftResponse: '⚠️ Interferencia.',
          studentIdea: opinionX,
          rightResponse: '⚠️ Error del sistema. Reintenta.'
        }
      ]);
      setInputValue(opinionX);
    } finally {
      setIsThinking(false);
    }
  };

  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isThinking) return;

    const nuevaIdeaEstudiante = inputValue;
    const apuntesCombinados = formatearApuntesParaIA();
    const opinionX = chapterReflection?.trim()
      ? chapterReflection
      : 'No hay reflexión inicial.';
    const historialValido = debateTurns.filter((t) => t.id !== 'loading-initial');

    setInputValue('');
    setIsThinking(true);

    try {
      const contexto = `${capituloActual.title}: ${capituloActual.challenge}`;
      const respuestas = await debatirConFilosofos(
        nuevaIdeaEstudiante,
        opinionX,
        apuntesCombinados,
        philosopherLeft,
        philosopherRight,
        contexto,
        historialValido.length + 1,
        historialValido
      );

      setDebateTurns((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          leftResponse:
            respuestas.isEvaluable === false
              ? respuestas.left
              : limpiarTextoIA(respuestas.left),
          studentIdea: nuevaIdeaEstudiante,
          rightResponse:
            respuestas.isEvaluable === false
              ? respuestas.right
              : limpiarTextoIA(respuestas.right),
          ...(respuestas.isEvaluable !== false && {
            leftScore: respuestas.leftScore,
            rightScore: respuestas.rightScore,
            leftFocus: respuestas.leftFocus,
            rightFocus: respuestas.rightFocus
          })
        }
      ]);
    } catch (error) {
      console.error(error);
      setDebateTurns((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          leftResponse: '⚠️ Error.',
          studentIdea: nuevaIdeaEstudiante,
          rightResponse: '⚠️ Error.'
        }
      ]);
      setInputValue(nuevaIdeaEstudiante);
    } finally {
      setIsThinking(false);
    }
  };

  const handleProfundizar = async (
    turnId: string,
    side: 'left' | 'right',
    textoOriginal: string,
    filosofo: PhilosopherProfile
  ) => {
    setDeepeningId(`${turnId}-${side}`);
    try {
      const textoProfundo = await profundizarArgumento(textoOriginal, filosofo);
      const textoLimpio = limpiarTextoIA(textoProfundo);
      setDebateTurns((prev) =>
        prev.map((turn) =>
          turn.id === turnId
            ? {
                ...turn,
                [side === 'left' ? 'leftDeepened' : 'rightDeepened']: textoLimpio
              }
            : turn
        )
      );
    } catch (error) {
      console.error(error);
    } finally {
      setDeepeningId(null);
    }
  };

  const handleGuardarEnNube = async () => {
    if (!sessionName.trim() || !finalConclusion.trim() || debateTurns.length === 0) return;
    setIsSaving(true);
    try {
      await guardarDebateEnNube({
        nombreSesion: sessionName,
        capituloId: capituloActual.id,
        reflexion: chapterReflection,
        turnos: debateTurns,
        conclusion: finalConclusion,
        savedNotes
      });
      await eliminarBorradorDeNube();
      alert('¡Tu conclusión final ha sido enviada y guardada exitosamente!');
    } catch (error) {
      console.error(error);
      alert('Hubo un error al guardar tu debate. Intenta de nuevo.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleReiniciarTrabajo = () => {
    if (
      window.confirm(
        '¿Estás seguro de querer iniciar un debate nuevo? Se borrará el actual en pantalla.'
      )
    ) {
      onCambiarCapitulo();
    }
  };

  const handleEliminarTurno = (turnId: string) => {
    if (
      window.confirm(
        '¿Estás seguro de querer eliminar este turno? Podrás volver a formular tu respuesta para esta ronda.'
      )
    ) {
      setDebateTurns((prev) => {
        const index = prev.findIndex((t) => t.id === turnId);
        if (index !== -1) {
          const turn = prev[index];
          if (!turn.leftResponse.includes('⚠️ Filtro') && !turn.leftResponse.includes('⚠️')) {
            setInputValue(turn.studentIdea);
          }
          return prev.slice(0, index);
        }
        return prev;
      });
      setIsClosing(false);
    }
  };

  const handleGuardarApunte = () => {
    if (activeModal === 1 && checkpoint1Text.trim()) {
      const texto = checkpoint1Text.trim();
      setSavedNotes((prev) => {
        const copia = [...prev];
        copia[0] = texto;
        return copia;
      });
      setIsCheckpoint1Passed(true);
      setActiveModal(null);
    } else if (activeModal === 2 && checkpoint2Text.trim()) {
      const texto = checkpoint2Text.trim();
      setSavedNotes((prev) => {
        const copia = [...prev];
        if (!copia[0]) copia[0] = '';
        copia[1] = texto;
        return copia;
      });
      setIsCheckpoint2Passed(true);
      setActiveModal(null);
    }
  };

  const agregarCitaAlCuaderno = (cita: string) => {
    const limpia = cita.trim();
    if (!limpia) return;
    setSavedNotes((prev) => (prev.includes(limpia) ? prev : [...prev, limpia]));
  };

  return {
    chapterReflection,
    sessionName,
    setSessionName,
    textoCapitulo,
    showChat,
    setShowChat,
    inputValue,
    setInputValue,
    isThinking,
    isSaving,
    referenciaAbierta,
    setReferenciaAbierta,
    hasInitializedDebate,
    debateTurns,
    deepeningId,
    isClosing,
    setIsClosing,
    finalConclusion,
    setFinalConclusion,
    savedNotes,
    isCheckpoint1Passed,
    checkpoint1Text,
    setCheckpoint1Text,
    isCheckpoint2Passed,
    checkpoint2Text,
    setCheckpoint2Text,
    activeModal,
    setActiveModal,
    philosopherLeft,
    philosopherRight,
    canGoToAgora: isCheckpoint1Passed && isCheckpoint2Passed,
    iniciarDebateAutomatico,
    handleSendMessage,
    handleProfundizar,
    handleGuardarEnNube,
    handleReiniciarTrabajo,
    handleEliminarTurno,
    handleGuardarApunte,
    agregarCitaAlCuaderno
  };
}