import type { Borrador } from '../services/dbService';
import { useLecturaAgora, type Capitulo } from '../hooks/useLecturaAgora';

import LecturaCapitulo from './LecturaCapitulo';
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

  return (
    <>
      <main className="flex flex-col relative flex-1 min-h-0 bg-parchment/95 shadow-2xl max-w-7xl mx-auto w-full border-x border-stone-300 print:shadow-none print:border-none print:bg-white">
        <header className="px-8 py-6 lg:px-16 border-b border-stone-300/50 flex-shrink-0 bg-parchment z-10 relative flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 print:hidden">
          <div>
            <button
              onClick={handleReiniciarTrabajo}
              className="mb-4 text-stone-500 hover:text-crimson transition-colors font-sans text-xs tracking-widest uppercase flex items-center gap-2 group"
            >
              <svg
                className="w-4 h-4 transform group-hover:-translate-x-1 transition-transform"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Cambiar Capítulo
            </button>
            <span className="text-xs font-sans font-bold tracking-[0.15em] text-crimson uppercase mb-1 block">
              El Reto a Debatir
            </span>
            <h2 className="text-2xl lg:text-3xl font-display font-medium text-ink leading-tight text-balance">
              {capituloActual.challenge}
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full lg:w-auto">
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

        <div className="flex-1 overflow-y-auto px-6 py-8 lg:px-12 scroll-smooth bg-white/50 flex flex-col relative print:overflow-visible print:p-0 print:bg-white">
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
            <LecturaCapitulo
              textoCapitulo={textoCapitulo}
              chapterReflection={chapterReflection}
              isCheckpoint1Passed={isCheckpoint1Passed}
              isCheckpoint2Passed={isCheckpoint2Passed}
              savedNotes={savedNotes}
              onOpenModal={setActiveModal}
              onTermClick={setReferenciaAbierta}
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
          onTextoChange={(val) => (activeModal === 1 ? setCheckpoint1Text(val) : setCheckpoint2Text(val))}
          onGuardar={handleGuardarApunte}
          onCerrar={() => setActiveModal(null)}
        />
      )}

      {referenciaAbierta && <ModalReferencia data={referenciaAbierta} onClose={() => setReferenciaAbierta(null)} />}
    </>
  );
}