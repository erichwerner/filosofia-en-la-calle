import { useEffect, useMemo, useState } from 'react';
import type { Borrador } from '../services/dbService';
import { useLecturaAgora, type Capitulo } from '../hooks/useLecturaAgora';
import { cargarGlosarioCapitulo, type TerminoGlosario } from '../data/capitulos';

import LibroLectura, {
  type NotaParadoja,
  type RecursoSubrayado
} from './LibroLectura';
import ModalReferencia from './ModalReferencia';
import ModalAsalto from './ModalAsalto';
import ChatAgora from './agora/ChatAgora';
import PanelRedaccion from './agora/PanelRedaccion';
import FichaProtocoloOralidad from './agora/FichaProtocoloOralidad';

export type { Capitulo };

interface VistaLecturaAgoraProps {
  capituloActual: Capitulo;
  borradorInicial: Borrador | null;
  onCambiarCapitulo: () => void;
}

const OBJETIVO_CARACTERES_HOJA = 1800;

export default function VistaLecturaAgora({
  capituloActual,
  borradorInicial,
  onCambiarCapitulo
}: VistaLecturaAgoraProps) {
  const {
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
    canGoToAgora,
    iniciarDebateAutomatico,
    handleSendMessage,
    handleProfundizar,
    handleGuardarEnNube,
    handleReiniciarTrabajo,
    handleEliminarTurno,
    handleGuardarApunte
  } = useLecturaAgora({ capituloActual, borradorInicial, onCambiarCapitulo });

  const [glosarioCapitulo, setGlosarioCapitulo] = useState<TerminoGlosario[]>([]);

  useEffect(() => {
    let cancelado = false;

    cargarGlosarioCapitulo(capituloActual.id)
      .then((items) => {
        if (!cancelado) setGlosarioCapitulo(items);
      })
      .catch((err) => {
        console.error('Error al cargar glosario del capítulo:', err);
        if (!cancelado) setGlosarioCapitulo([]);
      });

    return () => {
      cancelado = true;
    };
  }, [capituloActual.id]);

  // Divide el texto del capítulo en párrafos limpios para las hojas 3D
  const parrafosCapitulo = useMemo(() => {
    const raw = (textoCapitulo || '')
      .replace(/<[^>]+>/g, '\n')
      .split(/\n{2,}|\n/)
      .map((p) => p.trim())
      .filter((p) => p.length > 0);
    return raw.length > 0 ? raw : ['Este capítulo aún no tiene texto cargado.'];
  }, [textoCapitulo]);

  // Adapta el glosario del capítulo a los recursos de apoyo de LibroLectura
  const recursosCapitulo = useMemo<RecursoSubrayado[]>(() => {
    return glosarioCapitulo.map((item, idx) => ({
      id: `glosario-${capituloActual.id}-${idx}-${item.term}`,
      termino: item.title || item.term,
      resumen: item.deepDive || item.description,
      media: item.youtubeId
        ? {
            tipo: 'youtube',
            videoId: item.youtubeId,
            titulo: item.title || item.term
          }
        : item.imageUrl
          ? {
              tipo: 'imagen',
              src: item.imageUrl,
              caption: item.description || item.title || item.term
            }
          : undefined
    }));
  }, [capituloActual.id, glosarioCapitulo]);

  // Distribuye las dos paradojas del capítulo según el largo real estimado en hojas
  const paradojasCapitulo = useMemo<NotaParadoja[]>(() => {
    const largoTotal = parrafosCapitulo.join('\n\n').length;
    const totalHojas = Math.max(1, Math.ceil(largoTotal / OBJETIVO_CARACTERES_HOJA));
    const hojaParadoja1 = totalHojas >= 3 ? Math.floor(totalHojas * 0.25) : 0;
    const hojaParadoja2 =
      totalHojas >= 2
        ? Math.min(totalHojas - 1, Math.max(hojaParadoja1 + 1, Math.floor(totalHojas * 0.7)))
        : 0;

    return [
      {
        id: 'paradoja-1',
        pagina: hojaParadoja1,
        titulo: 'Asalto 1',
        pregunta:
          capituloActual.asalto1 ||
          'Imagina una situación real donde cumplir esta primera postura al pie de la letra provoque un resultado absurdo, dañino o contrario a su propio sentido. ¿Cuál sería ese caso?'
      },
      {
        id: 'paradoja-2',
        pagina: hojaParadoja2,
        titulo: 'Asalto 2',
        pregunta:
          capituloActual.asalto2 ||
          'Si aplicamos esta segunda propuesta sin límites para lograr un buen resultado, ¿en qué situación concreta terminaríamos cometiendo una injusticia o perjudicando a alguien que no lo merece?'
      }
    ];
  }, [capituloActual.asalto1, capituloActual.asalto2, parrafosCapitulo]);

  const handleIrAlAgoraDesdeLibro = () => {
    if (isClosing) {
      setIsClosing(false);
      setShowChat(true);
      return;
    }
    if (!hasInitializedDebate) {
      iniciarDebateAutomatico();
    } else {
      setShowChat(true);
    }
  };

  const handleGuardarNotaDesdeLibro = (nota: string) => {
    const texto = nota.trim();
    if (!texto) return;
    if (!isCheckpoint1Passed) {
      setCheckpoint1Text(texto);
      setActiveModal(1);
    } else {
      setCheckpoint2Text(texto);
      setActiveModal(2);
    }
  };

  const esModoLectura = !showChat && !isClosing;

  return (
    <>
      <main
        className={`flex flex-col relative flex-1 min-h-0 w-full print:shadow-none print:border-none print:bg-white ${
          esModoLectura
            ? 'escena-lectura-bg text-ink'
            : 'max-w-7xl mx-auto bg-parchment/95 shadow-2xl border-x border-stone-300'
        }`}
      >
        <header
          className={`px-8 py-6 lg:px-16 border-b flex-shrink-0 z-10 relative flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 print:hidden ${
            esModoLectura
              ? 'bg-transparent border-stone-200/20 text-stone-100'
              : 'bg-parchment border-stone-300/50'
          }`}
        >
          <div>
            <button
              onClick={handleReiniciarTrabajo}
              className={`mb-4 transition-colors font-sans text-xs tracking-widest uppercase flex items-center gap-2 group ${
                esModoLectura
                  ? 'text-stone-300 hover:text-white'
                  : 'text-stone-500 hover:text-crimson'
              }`}
            >
              <svg
                className="w-4 h-4 transform group-hover:-translate-x-1 transition-transform"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              Cambiar Capítulo
            </button>
            <span
              className={`text-xs font-sans font-bold tracking-[0.15em] uppercase mb-1 block ${
                esModoLectura ? 'text-amber-300' : 'text-crimson'
              }`}
            >
              El Reto a Debatir
            </span>
            <h2
              className={`text-2xl lg:text-3xl font-display font-medium leading-tight text-balance ${
                esModoLectura ? 'text-stone-100' : 'text-ink'
              }`}
            >
              {capituloActual.challenge}
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full lg:w-auto">
            {esModoLectura && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveModal(1)}
                  className={`px-3 py-2 text-[11px] font-sans uppercase tracking-wider rounded-sm border transition-colors ${
                    isCheckpoint1Passed
                      ? 'border-emerald-300/80 bg-emerald-950/60 text-emerald-200'
                      : 'border-amber-200/50 bg-stone-900/55 text-amber-100 hover:bg-stone-900/75'
                  }`}
                >
                  {isCheckpoint1Passed ? '✓ Asalto 1' : 'Asalto 1'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModal(2)}
                  className={`px-3 py-2 text-[11px] font-sans uppercase tracking-wider rounded-sm border transition-colors ${
                    isCheckpoint2Passed
                      ? 'border-emerald-300/80 bg-emerald-950/60 text-emerald-200'
                      : 'border-amber-200/50 bg-stone-900/55 text-amber-100 hover:bg-stone-900/75'
                  }`}
                >
                  {isCheckpoint2Passed ? '✓ Asalto 2' : 'Asalto 2'}
                </button>
              </div>
            )}

            <button
              disabled={!canGoToAgora && !showChat && !hasInitializedDebate}
              onClick={() => {
                if (isClosing) {
                  setIsClosing(false);
                  setShowChat(true);
                  return;
                }
                if (!showChat && !hasInitializedDebate) iniciarDebateAutomatico();
                else setShowChat(!showChat);
              }}
              className={`px-6 py-3 border font-sans text-xs tracking-widest uppercase rounded-sm transition-colors shadow-sm flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed ${
                showChat || isClosing
                  ? 'border-crimson text-crimson hover:bg-crimson hover:text-white'
                  : esModoLectura
                    ? 'border-stone-200/60 bg-stone-950/55 text-stone-100 hover:bg-stone-900/80'
                    : 'border-ink text-ink hover:bg-ink hover:text-parchment'
              }`}
            >
              {isClosing
                ? 'Volver al Ágora'
                : showChat
                  ? 'Volver a la Lectura'
                  : 'Ir al Ágora (Debate)'}
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-6 lg:px-10 scroll-smooth bg-transparent flex flex-col relative print:overflow-visible print:p-0 print:bg-white">
          {isClosing ? (
            <FichaProtocoloOralidad
              tituloCapitulo={capituloActual.title}
              reto={capituloActual.challenge}
              reflexionInicial={chapterReflection}
              asaltos={savedNotes.filter((n) => n && n.trim() !== '')}
              debateTurns={debateTurns}
              finalConclusion={finalConclusion}
              setFinalConclusion={setFinalConclusion}
              sessionName={sessionName}
              setSessionName={setSessionName}
              isSaving={isSaving}
              handleGuardarEnNube={handleGuardarEnNube}
              onVolverAlAgora={() => {
                setIsClosing(false);
                setShowChat(true);
              }}
            />
          ) : !showChat ? (
            <LibroLectura
              titulo={capituloActual.title}
              parrafos={parrafosCapitulo}
              recursos={recursosCapitulo}
              paradojas={paradojasCapitulo}
              notasGuardadas={savedNotes}
              onGuardarNota={handleGuardarNotaDesdeLibro}
              onIrAlAgora={handleIrAlAgoraDesdeLibro}
            />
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
                <PanelRedaccion
                  inputValue={inputValue}
                  setInputValue={setInputValue}
                  isThinking={isThinking}
                  handleSendMessage={handleSendMessage}
                  debateTurnsLength={debateTurns.length}
                  setIsClosing={setIsClosing}
                />
              </div>
            </div>
          )}
        </div>
      </main>

      {activeModal !== null && (
        <ModalAsalto
          tipo={activeModal}
          yaRespondido={activeModal === 1 ? isCheckpoint1Passed : isCheckpoint2Passed}
          pregunta={
            activeModal === 1
              ? capituloActual.asalto1 ||
                'Imagina una situación real donde cumplir esta primera postura al pie de la letra provoque un resultado absurdo, dañino o contrario a su propio sentido. ¿Cuál sería ese caso?'
              : capituloActual.asalto2 ||
                'Si aplicamos esta segunda propuesta sin límites para lograr un buen resultado, ¿en qué situación concreta terminaríamos cometiendo una injusticia o perjudicando a alguien que no lo merece?'
          }
          texto={activeModal === 1 ? checkpoint1Text : checkpoint2Text}
          onTextoChange={(val) =>
            activeModal === 1 ? setCheckpoint1Text(val) : setCheckpoint2Text(val)
          }
          onGuardar={handleGuardarApunte}
          onCerrar={() => setActiveModal(null)}
        />
      )}

      {referenciaAbierta && (
        <ModalReferencia data={referenciaAbierta} onClose={() => setReferenciaAbierta(null)} />
      )}
    </>
  );
}