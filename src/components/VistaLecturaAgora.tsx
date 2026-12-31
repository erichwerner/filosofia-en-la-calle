import { useEffect, useMemo, useState } from 'react';
import type { Borrador } from '../services/dbService';
import { useLecturaAgora, type Capitulo } from '../hooks/useLecturaAgora';
import { cargarGlosarioCapitulo, type TerminoGlosario } from '../data/glosario';
import { partirEnHojasMinimas } from '../utils/paginacionLectura';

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

interface EstadoAvisoParadojas {
  capituloId: string;
  mensaje: string;
}

function normalizarParaBusqueda(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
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
    handleGuardarApunte,
    agregarCitaAlCuaderno
  } = useLecturaAgora({ capituloActual, borradorInicial, onCambiarCapitulo });

  const [glosarioCapitulo, setGlosarioCapitulo] = useState<TerminoGlosario[]>([]);
  const [estadoAviso, setEstadoAviso] = useState<EstadoAvisoParadojas | null>(null);

  const avisoParadojas =
    estadoAviso?.capituloId === capituloActual.id ? estadoAviso.mensaje : '';

  const fijarAvisoParadojas = (mensaje: string) => {
    setEstadoAviso(mensaje ? { capituloId: capituloActual.id, mensaje } : null);
  };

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

  const cargandoTexto = !textoCapitulo || textoCapitulo.trim().length === 0;

  const parrafosCapitulo = useMemo(() => {
    const raw = (textoCapitulo || '')
      .replace(/<[^>]+>/g, '\n')
      .split(/\n{2,}|\n/)
      .map((p) => p.trim())
      .filter((p) => p.length > 0);
    return raw.length > 0 ? raw : ['Este capítulo aún no tiene texto cargado.'];
  }, [textoCapitulo]);

  const hojasReales = useMemo(
    () => partirEnHojasMinimas(parrafosCapitulo),
    [parrafosCapitulo]
  );

  const recursosCapitulo = useMemo<RecursoSubrayado[]>(() => {
    const totalHojas = Math.max(1, hojasReales.length);

    return glosarioCapitulo.map((item, idx) => {
      const termino = item.title || item.term;
      const baseTermino = normalizarParaBusqueda(
        termino.replace(/\(.*?\)/g, '').split(':')[0]
      );

      const hojaMatch =
        baseTermino.length >= 3
          ? hojasReales.findIndex((hoja) =>
              normalizarParaBusqueda(hoja.join('\n\n')).includes(baseTermino)
            )
          : -1;

      const paginaAsignada =
        hojaMatch >= 0 ? hojaMatch : Math.min(totalHojas - 1, idx % totalHojas);

      return {
        id: `glosario-${capituloActual.id}-${idx}-${item.term}`,
        termino,
        resumen: item.deepDive || item.description,
        pagina: paginaAsignada,
        media: item.youtubeId
          ? {
              tipo: 'youtube',
              videoId: item.youtubeId,
              titulo: termino
            }
          : item.imageUrl
            ? {
                tipo: 'imagen',
                src: item.imageUrl,
                caption: item.description || termino
              }
            : undefined
      };
    });
  }, [capituloActual.id, glosarioCapitulo, hojasReales]);

  // Paradoja 1 ~1/2 del texto; Paradoja 2 ~3/4 del texto
  const paradojasCapitulo = useMemo<NotaParadoja[]>(() => {
    const totalHojas = hojasReales.length;
    if (totalHojas <= 1) {
      return [
        {
          id: 'paradoja-1',
          pagina: 0,
          titulo: 'Paradoja 1',
          pregunta:
            capituloActual.asalto1 ||
            'Imagina una situación real donde cumplir esta primera postura al pie de la letra provoque un resultado absurdo, dañino o contrario a su propio sentido. ¿Cuál sería ese caso?'
        },
        {
          id: 'paradoja-2',
          pagina: 0,
          titulo: 'Paradoja 2',
          pregunta:
            capituloActual.asalto2 ||
            'Si aplicamos esta segunda propuesta sin límites para lograr un buen resultado, ¿en qué situación concreta terminaríamos cometiendo una injusticia o perjudicando a alguien que no lo merece?'
        }
      ];
    }

    const hojaParadoja1 = Math.max(
      0,
      Math.min(totalHojas - 2, Math.floor(totalHojas * 0.5))
    );
    const hojaParadoja2 = Math.max(
      hojaParadoja1 + 1,
      Math.min(totalHojas - 1, Math.floor(totalHojas * 0.75))
    );

    return [
      {
        id: 'paradoja-1',
        pagina: hojaParadoja1,
        titulo: 'Paradoja 1',
        pregunta:
          capituloActual.asalto1 ||
          'Imagina una situación real donde cumplir esta primera postura al pie de la letra provoque un resultado absurdo, dañino o contrario a su propio sentido. ¿Cuál sería ese caso?'
      },
      {
        id: 'paradoja-2',
        pagina: hojaParadoja2,
        titulo: 'Paradoja 2',
        pregunta:
          capituloActual.asalto2 ||
          'Si aplicamos esta segunda propuesta sin límites para lograr un buen resultado, ¿en qué situación concreta terminaríamos cometiendo una injusticia o perjudicando a alguien que no lo merece?'
      }
    ];
  }, [capituloActual.asalto1, capituloActual.asalto2, hojasReales.length]);

  const paradoja1Lista = Boolean(checkpoint1Text.trim());
  const paradoja2Lista = Boolean(checkpoint2Text.trim());
  const paradojasCompletas = paradoja1Lista && paradoja2Lista;

  const exigirParadojasAntesDeAgora = (): boolean => {
    if (!paradoja1Lista) {
      fijarAvisoParadojas(
        'Debes proponer una respuesta para la Paradoja 1 antes de ir al Ágora.'
      );
      setActiveModal(1);
      return false;
    }
    if (!paradoja2Lista) {
      fijarAvisoParadojas(
        'Debes proponer una respuesta para la Paradoja 2 antes de ir al Ágora.'
      );
      setActiveModal(2);
      return false;
    }
    fijarAvisoParadojas('');
    return true;
  };

  const abrirAgoraSeguro = () => {
    if (isClosing) {
      setIsClosing(false);
      setShowChat(true);
      return;
    }
    if (!showChat && !hasInitializedDebate) {
      if (!exigirParadojasAntesDeAgora()) return;
      iniciarDebateAutomatico();
      return;
    }
    if (!showChat && !exigirParadojasAntesDeAgora()) return;
    setShowChat(!showChat);
  };

  const handleIrAlAgoraDesdeLibro = () => {
    if (isClosing) {
      setIsClosing(false);
      setShowChat(true);
      return;
    }
    if (!exigirParadojasAntesDeAgora()) return;
    if (!hasInitializedDebate) {
      iniciarDebateAutomatico();
    } else {
      setShowChat(true);
    }
  };

  // Solo guarda citas/notas del cuaderno; las paradojas se gestionan en el overlay de LibroLectura
  const handleGuardarNotaDesdeLibro = (nota: string) => {
    const texto = nota.trim();
    if (!texto) return;
    agregarCitaAlCuaderno(texto);
  };

  const handleConfirmarParadojaDesdeLibro = (num: 1 | 2, respuesta: string) => {
    if (num === 1) setCheckpoint1Text(respuesta);
    if (num === 2) setCheckpoint2Text(respuesta);
    fijarAvisoParadojas('');
  };

  const esModoLectura = !showChat && !isClosing;
  const notasValidas = savedNotes.filter((n) => n && n.trim() !== '');
  const asaltosConstruidos = [
    checkpoint1Text.trim(),
    checkpoint2Text.trim(),
    ...notasValidas
  ].filter(Boolean);

  const asaltosParaProtocolo =
    asaltosConstruidos.length > 0 ? asaltosConstruidos : notasValidas;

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
              type="button"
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
            <button
              type="button"
              disabled={!canGoToAgora && !showChat && !hasInitializedDebate && !paradojasCompletas}
              onClick={abrirAgoraSeguro}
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

        {avisoParadojas && esModoLectura && (
          <div
            role="alert"
            className="mx-8 lg:mx-16 mt-4 px-4 py-2.5 bg-amber-50 border border-amber-300 text-crimson text-xs font-sans rounded-sm"
          >
            {avisoParadojas}
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-4 py-6 lg:px-10 scroll-smooth bg-transparent flex flex-col relative print:overflow-visible print:p-0 print:bg-white">
          {isClosing ? (
            <FichaProtocoloOralidad
              tituloCapitulo={capituloActual.title}
              reto={capituloActual.challenge}
              reflexionInicial={chapterReflection}
              asaltos={asaltosParaProtocolo}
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
            cargandoTexto ? (
              <div className="w-full max-w-5xl mx-auto px-4 md:px-8 py-16 flex items-center justify-center">
                <p className="font-serif text-sm md:text-base text-stone-200/90 animate-pulse tracking-widest uppercase">
                  Preparando cuaderno de lectura...
                </p>
              </div>
            ) : (
              <LibroLectura
                key={capituloActual.id}
                titulo={capituloActual.title}
                parrafos={parrafosCapitulo}
                recursos={recursosCapitulo}
                paradojas={paradojasCapitulo}
                paradoja1Resuelta={paradoja1Lista}
                paradoja2Resuelta={paradoja2Lista}
                paradoja1Texto={checkpoint1Text}
                paradoja2Texto={checkpoint2Text}
                onChangeParadoja1={(val) => setCheckpoint1Text(val)}
                onChangeParadoja2={(val) => setCheckpoint2Text(val)}
                onConfirmarParadoja={handleConfirmarParadojaDesdeLibro}
                notasGuardadas={savedNotes}
                onGuardarNota={handleGuardarNotaDesdeLibro}
                onIrAlAgora={handleIrAlAgoraDesdeLibro}
              />
            )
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
          onGuardar={(...args) => {
            fijarAvisoParadojas('');
            return handleGuardarApunte(...args);
          }}
          onCerrar={() => setActiveModal(null)}
        />
      )}

      {referenciaAbierta && (
        <ModalReferencia data={referenciaAbierta} onClose={() => setReferenciaAbierta(null)} />
      )}
    </>
  );
}