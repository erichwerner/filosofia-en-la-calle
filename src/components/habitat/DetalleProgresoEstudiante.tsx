import { useEffect, useState } from 'react';
import {
  obtenerProgresoEstudiante,
  guardarEvaluacionDocente,
  desbloquearCapituloEstudiante,
  type ProgresoEstudiante,
  type NivelLogro
} from '../../services/dbService';

interface DetalleProgresoEstudianteProps {
  uid: string;
  nombre: string;
}

const NIVELES: { valor: NivelLogro; etiqueta: string; color: string }[] = [
  { valor: 'inicial', etiqueta: 'Inicial', color: 'bg-rose-100 border-rose-300 text-rose-900' },
  { valor: 'en_desarrollo', etiqueta: 'En desarrollo', color: 'bg-amber-100 border-amber-300 text-amber-900' },
  { valor: 'logrado', etiqueta: 'Logrado', color: 'bg-sky-100 border-sky-300 text-sky-900' },
  { valor: 'destacado', etiqueta: 'Destacado', color: 'bg-emerald-100 border-emerald-300 text-emerald-900' }
];

const CRITERIOS: {
  clave: 'preconceptual' | 'lecturaPostIts' | 'argumentacionAgora' | 'protocoloOralidad';
  titulo: string;
  descripcion: string;
}[] = [
  {
    clave: 'preconceptual',
    titulo: '1. Postura preconceptual',
    descripcion: 'Claridad y toma de posición inicial frente al dilema.'
  },
  {
    clave: 'lecturaPostIts',
    titulo: '2. Lectura crítica (Post-its)',
    descripcion: 'Detección de paradojas y conexión con casos reales.'
  },
  {
    clave: 'argumentacionAgora',
    titulo: '3. Argumentación en el Ágora',
    descripcion: 'Solidez, uso de conceptos filosóficos y respuesta a objeciones.'
  },
  {
    clave: 'protocoloOralidad',
    titulo: '4. Protocolo de oralidad',
    descripcion: 'Coherencia, síntesis y claridad de la propuesta final.'
  }
];

export default function DetalleProgresoEstudiante({ uid, nombre }: DetalleProgresoEstudianteProps) {
  const [progreso, setProgreso] = useState<ProgresoEstudiante | null>(null);
  const [cargando, setCargando] = useState(true);
  const [verTurnos, setVerTurnos] = useState(false);
  const [verRubrica, setVerRubrica] = useState(false);

  const [rubrica, setRubrica] = useState<{
    preconceptual: NivelLogro;
    lecturaPostIts: NivelLogro;
    argumentacionAgora: NivelLogro;
    protocoloOralidad: NivelLogro;
    retroalimentacion: string;
  }>({
    preconceptual: 'en_desarrollo',
    lecturaPostIts: 'en_desarrollo',
    argumentacionAgora: 'en_desarrollo',
    protocoloOralidad: 'en_desarrollo',
    retroalimentacion: ''
  });

  const [guardandoEval, setGuardandoEval] = useState(false);
  const [evalGuardadaOk, setEvalGuardadaOk] = useState(false);
  const [desbloqueando, setDesbloqueando] = useState(false);

  useEffect(() => {
    let activo = true;
    obtenerProgresoEstudiante(uid)
      .then((data) => {
        if (!activo) return;
        setProgreso(data);

        const capId = data.borrador?.selectedChapterId || data.debates[0]?.capituloId;
        if (capId && data.evaluaciones[capId]) {
          const ev = data.evaluaciones[capId];
          setRubrica({
            preconceptual: ev.preconceptual,
            lecturaPostIts: ev.lecturaPostIts,
            argumentacionAgora: ev.argumentacionAgora,
            protocoloOralidad: ev.protocoloOralidad,
            retroalimentacion: ev.retroalimentacion || ''
          });
        }
      })
      .finally(() => {
        if (activo) setCargando(false);
      });
    return () => {
      activo = false;
    };
  }, [uid]);

  if (cargando) {
    return <p className="text-xs text-stone-500 italic py-2">Cargando progreso de {nombre}...</p>;
  }

  const borrador = progreso?.borrador;
  const ultimoDebate = progreso?.debates[0];

  if (!borrador && !ultimoDebate) {
    return <p className="text-xs text-stone-500 italic py-2">Sin actividad registrada todavía.</p>;
  }

  const capituloId = borrador?.selectedChapterId || ultimoDebate?.capituloId || 'cap-1';
  const reflexion = borrador?.chapterReflection || ultimoDebate?.reflexion || '';
  const notasFuente = borrador?.savedNotes?.length ? borrador.savedNotes : ultimoDebate?.savedNotes || [];
  const postIts = notasFuente.filter((n) => n && n.trim() !== '');
  const turnos = borrador?.turnos?.length ? borrador.turnos : ultimoDebate?.turnos || [];
  const conclusion = borrador?.conclusion || ultimoDebate?.conclusion || '';
  const finalizado = Boolean(ultimoDebate);
  const tieneEvaluacion = Boolean(progreso?.evaluaciones[capituloId]);

  const handleGuardarEvaluacion = async () => {
    setGuardandoEval(true);
    setEvalGuardadaOk(false);
    try {
      await guardarEvaluacionDocente(uid, {
        capituloId,
        ...rubrica
      });
      setProgreso((prev) =>
        prev
          ? {
              ...prev,
              evaluaciones: {
                ...prev.evaluaciones,
                [capituloId]: { capituloId, ...rubrica }
              }
            }
          : prev
      );
      setEvalGuardadaOk(true);
    } catch {
      alert('No se pudo guardar la evaluación. Revisa tus permisos de Firestore.');
    } finally {
      setGuardandoEval(false);
    }
  };

  const handleDesbloquear = async () => {
    if (
      !window.confirm(
        `¿Desbloquear el borrador activo de ${nombre}? El estudiante podrá elegir otro capítulo o reiniciar su trabajo actual (los debates ya entregados se conservan).`
      )
    ) {
      return;
    }

    setDesbloqueando(true);
    try {
      await desbloquearCapituloEstudiante(uid);
      setProgreso((prev) => (prev ? { ...prev, borrador: null } : prev));
    } catch {
      alert('No se pudo desbloquear el capítulo.');
    } finally {
      setDesbloqueando(false);
    }
  };

  return (
    <div className="mt-2 p-3 bg-parchment/70 border border-stone-200 rounded-sm space-y-3 text-xs font-sans">
      {/* Encabezado con capítulo y acciones docentes */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-stone-200">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 bg-ink text-parchment text-[10px] font-bold uppercase tracking-wider rounded-sm">
            {capituloId}
          </span>
          {tieneEvaluacion && (
            <span className="px-2 py-0.5 bg-emerald-100 text-emerald-900 border border-emerald-200 text-[10px] font-bold uppercase rounded-sm">
              Evaluado
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setVerRubrica((prev) => !prev)}
            className="px-2.5 py-1 border border-ink text-ink hover:bg-ink hover:text-parchment text-[10px] font-bold uppercase tracking-wider rounded-sm transition-colors"
          >
            {verRubrica ? 'Ocultar rúbrica' : tieneEvaluacion ? 'Ver / Editar rúbrica' : 'Evaluar con rúbrica'}
          </button>

          {borrador && (
            <button
              type="button"
              disabled={desbloqueando}
              onClick={handleDesbloquear}
              className="px-2.5 py-1 border border-crimson text-crimson hover:bg-crimson hover:text-white text-[10px] font-bold uppercase tracking-wider rounded-sm transition-colors disabled:opacity-50"
            >
              {desbloqueando ? 'Desbloqueando...' : 'Desbloquear capítulo'}
            </button>
          )}
        </div>
      </div>

      {/* Barra de 4 etapas */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div
          className={`p-2 rounded-sm border ${
            reflexion ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-white border-stone-200 text-stone-400'
          }`}
        >
          <span className="font-bold block">1. Preconceptual</span>
          <span>{reflexion ? 'Completada' : 'Pendiente'}</span>
        </div>
        <div
          className={`p-2 rounded-sm border ${
            postIts.length >= 2
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : postIts.length === 1
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-white border-stone-200 text-stone-400'
          }`}
        >
          <span className="font-bold block">2. Lectura / Post-its</span>
          <span>{postIts.length}/2 paradojas</span>
        </div>
        <div
          className={`p-2 rounded-sm border ${
            turnos.length > 0 ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-white border-stone-200 text-stone-400'
          }`}
        >
          <span className="font-bold block">3. Ágora</span>
          <span>
            {turnos.length} {turnos.length === 1 ? 'ronda' : 'rondas'}
          </span>
        </div>
        <div
          className={`p-2 rounded-sm border ${
            finalizado
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : conclusion
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-white border-stone-200 text-stone-400'
          }`}
        >
          <span className="font-bold block">4. Oralidad</span>
          <span>{finalizado ? 'Entregado' : conclusion ? 'En borrador' : 'Pendiente'}</span>
        </div>
      </div>

      {/* Panel de Rúbrica por Niveles de Logro */}
      {verRubrica && (
        <div className="p-3 bg-white border border-stone-300 rounded-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-bold uppercase tracking-wider text-[10px] text-ink">
              Rúbrica formativa — Niveles de logro ({capituloId})
            </span>
            {evalGuardadaOk && (
              <span className="text-[11px] font-bold text-emerald-700">✓ Evaluación guardada</span>
            )}
          </div>

          <div className="space-y-2.5">
            {CRITERIOS.map((c) => (
              <div key={c.clave} className="space-y-1">
                <div>
                  <span className="font-bold text-ink">{c.titulo}</span>
                  <span className="text-stone-500 ml-1.5">— {c.descripcion}</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {NIVELES.map((n) => {
                    const activo = rubrica[c.clave] === n.valor;
                    return (
                      <button
                        key={n.valor}
                        type="button"
                        onClick={() => {
                          setRubrica((prev) => ({ ...prev, [c.clave]: n.valor }));
                          setEvalGuardadaOk(false);
                        }}
                        className={`px-2 py-1 text-[11px] rounded-sm border transition-all ${
                          activo
                            ? `${n.color} font-bold shadow-sm`
                            : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100'
                        }`}
                      >
                        {n.etiqueta}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div>
            <label className="font-bold uppercase tracking-wider text-[10px] text-stone-600 block mb-1">
              Retroalimentación docente
            </label>
            <textarea
              rows={2}
              value={rubrica.retroalimentacion}
              onChange={(e) => {
                setRubrica((prev) => ({ ...prev, retroalimentacion: e.target.value }));
                setEvalGuardadaOk(false);
              }}
              placeholder="Escribe una observación formativa breve para el estudiante..."
              className="w-full p-2 border border-stone-300 rounded-sm text-xs text-ink focus:outline-none focus:border-ink"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={guardandoEval}
              onClick={handleGuardarEvaluacion}
              className="px-4 py-1.5 bg-ink text-parchment hover:bg-crimson text-[11px] font-bold uppercase tracking-wider rounded-sm transition-colors disabled:opacity-50"
            >
              {guardandoEval ? 'Guardando...' : 'Guardar evaluación'}
            </button>
          </div>
        </div>
      )}

      {/* 1. Postura preconceptual */}
      {reflexion && (
        <div>
          <span className="font-bold uppercase tracking-wider text-[10px] text-crimson block">
            Postura preconceptual
          </span>
          <p className="text-stone-700 italic mt-0.5 whitespace-pre-line">{reflexion}</p>
        </div>
      )}

      {/* 2. Post-its de lectura */}
      {postIts.length > 0 && (
        <div className="space-y-1.5">
          <span className="font-bold uppercase tracking-wider text-[10px] text-amber-700 block">
            Post-its de lectura
          </span>
          {postIts.map((nota, idx) => (
            <p key={idx} className="bg-amber-50 border-l-2 border-amber-500 px-2.5 py-1.5 text-stone-800 italic">
              <strong>Paradoja {idx + 1}:</strong> "{nota}"
            </p>
          ))}
        </div>
      )}

      {/* 3. Turnos del Ágora */}
      {turnos.length > 0 && (
        <div>
          <button
            type="button"
            onClick={() => setVerTurnos((prev) => !prev)}
            className="font-bold uppercase tracking-wider text-[10px] text-ink underline hover:text-crimson"
          >
            {verTurnos ? 'Ocultar argumentos del Ágora' : `Ver argumentos del Ágora (${turnos.length})`}
          </button>
          {verTurnos && (
            <div className="mt-2 space-y-2">
              {turnos.map((turno, idx) => (
                <div key={turno.id || idx} className="bg-white border border-stone-200 p-2 rounded-sm">
                  <span className="text-[10px] font-bold text-stone-500 uppercase">Ronda {idx + 1}</span>
                  <p className="text-ink mt-0.5 whitespace-pre-line">{turno.studentIdea}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 4. Protocolo de oralidad / Conclusión */}
      {conclusion && (
        <div>
          <span className="font-bold uppercase tracking-wider text-[10px] text-ink block">
            Protocolo de oralidad / Conclusión {finalizado ? '(Enviado)' : '(Borrador)'}
          </span>
          <p className="text-stone-800 mt-0.5 whitespace-pre-line bg-white p-2 border border-stone-200 rounded-sm">
            {conclusion}
          </p>
        </div>
      )}
    </div>
  );
}