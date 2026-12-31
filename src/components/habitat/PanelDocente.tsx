import { useState, useEffect, useMemo, type FormEvent } from 'react';
import {
  crearCurso,
  obtenerCursosDocente,
  eliminarCurso,
  crearEstudianteAutorizado,
  type Curso,
  type UserProfile
} from '../../services/habitatService';
import type { Borrador } from '../../services/dbService';
import SeccionClavesDocentes from './SeccionClavesDocentes';
import TarjetaCurso from './TarjetaCurso';

export interface InsigniaPreconceptualProps {
  porcentaje?: Borrador['porcentajePreconceptual'];
  origen?: Borrador['origenEvaluacionPreconceptual'];
}

export function InsigniaPreconceptual({ porcentaje, origen }: InsigniaPreconceptualProps) {
  if (typeof porcentaje !== 'number') {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[10px] font-sans uppercase tracking-wider bg-stone-100 text-stone-500 border border-stone-200">
        Preconceptual: sin evaluar
      </span>
    );
  }

  const estilo =
    porcentaje >= 80
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
      : porcentaje >= 55
        ? 'bg-sky-50 text-sky-800 border-sky-200'
        : 'bg-amber-50 text-amber-800 border-amber-200';

  return (
    <span
      title={
        origen === 'ia'
          ? 'Último porcentaje óptimo evaluado con IA (Responde, Argumenta, Evidencia, Sintaxis)'
          : 'Estimación formativa local (sin conexión IA)'
      }
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-[10px] font-sans uppercase tracking-wider font-bold border ${estilo}`}
    >
      <span>Preconceptual: {porcentaje}%</span>
      {origen === 'local' && <span className="font-normal opacity-75">(local)</span>}
    </span>
  );
}

interface PanelDocenteProps {
  perfil: UserProfile;
  onEntrarComoEstudiante: () => void;
}

export default function PanelDocente({ perfil, onEntrarComoEstudiante }: PanelDocenteProps) {
  const esAdmin = perfil.rol === 'admin';

  const [cursos, setCursos] = useState<Curso[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [filtroCurso, setFiltroCurso] = useState('');

  // Formulario: Curso + Nombre del estudiante + Clave
  const [cursoInput, setCursoInput] = useState('');
  const [nombreEstudiante, setNombreEstudiante] = useState('');
  const [claveOpcional, setClaveOpcional] = useState('');
  const [creando, setCreando] = useState(false);
  const [eliminandoId, setEliminandoId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    let montado = true;
    obtenerCursosDocente(perfil.uid, esAdmin)
      .then((listaCursos) => {
        if (montado) setCursos(listaCursos);
      })
      .catch((err) => {
        console.error(err);
        if (montado) setError('No se pudieron cargar los cursos.');
      })
      .finally(() => {
        if (montado) setLoading(false);
      });

    return () => {
      montado = false;
    };
  }, [perfil.uid, esAdmin]);

  const cursosFiltrados = useMemo(() => {
    const q = filtroCurso.trim().toUpperCase();
    if (!q) return cursos;
    return cursos.filter((c) => c.grupo.toUpperCase().includes(q));
  }, [cursos, filtroCurso]);

  const handleAgregarEstudiante = async (e: FormEvent) => {
    e.preventDefault();
    const grupoNormalizado = cursoInput.trim().toUpperCase();
    const nombreLimpio = nombreEstudiante.trim();
    if (!grupoNormalizado || !nombreLimpio) return;

    setCreando(true);
    setError('');
    setAviso('');
    try {
      let cursoDestino = cursos.find((c) => c.grupo.toUpperCase() === grupoNormalizado);

      if (!cursoDestino) {
        cursoDestino = await crearCurso(perfil.uid, perfil.email, grupoNormalizado, 'Filosofía');
        setCursos((prev) => [cursoDestino!, ...prev]);
      }

      await crearEstudianteAutorizado(
        perfil.uid,
        cursoDestino.id,
        cursoDestino.grupo,
        nombreLimpio,
        claveOpcional.trim()
      );

      setNombreEstudiante('');
      setClaveOpcional('');
      setRefreshKey((prev) => prev + 1);
      setAviso(`Estudiante "${nombreLimpio}" registrado en ${cursoDestino.grupo}.`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al registrar al estudiante.');
    } finally {
      setCreando(false);
    }
  };

  const handleEliminarCurso = async (curso: Curso) => {
    if (!window.confirm(`¿Eliminar el curso "${curso.grupo}"? Esta acción no se puede deshacer.`)) {
      return;
    }
    setEliminandoId(curso.id);
    setError('');
    setAviso('');
    try {
      await eliminarCurso(curso.id);
      setCursos((prev) => prev.filter((c) => c.id !== curso.id));
      setAviso(`Curso "${curso.grupo}" eliminado.`);
    } catch (err) {
      console.error(err);
      setError('No se pudo eliminar el curso.');
    } finally {
      setEliminandoId(null);
    }
  };

  const copiarClave = async (clave: string) => {
    setError('');
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(clave);
        setAviso(`Clave "${clave}" copiada al portapapeles.`);
      } else {
        setAviso(`Clave: ${clave}`);
      }
    } catch {
      setAviso(`No se pudo copiar automáticamente. Clave: ${clave}`);
    }
  };

  return (
    <div className="max-w-5xl mx-auto w-full px-6 py-12 overflow-y-auto flex-1">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 border-b border-stone-300 pb-6">
        <div>
          <span className="text-xs font-sans font-bold uppercase tracking-[0.2em] text-crimson">
            {esAdmin ? 'Administración Global' : 'Panel Docente'}
          </span>
          <h1 className="text-3xl font-display text-ink mt-1">
            Gestión de Cursos, Estudiantes y Progreso
          </h1>
        </div>
        <button
          type="button"
          onClick={onEntrarComoEstudiante}
          className="px-5 py-2.5 border border-ink text-ink hover:bg-ink hover:text-parchment font-sans text-xs uppercase tracking-widest rounded-sm transition-colors"
        >
          Probar vista de Estudiante
        </button>
      </div>

      {/* Leyenda de insignias preconceptuales (IA / local) */}
      <div className="bg-white/80 border border-stone-200 rounded-sm px-4 py-3 mb-8 flex flex-wrap items-center justify-between gap-3 text-xs font-sans text-stone-600">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-ink uppercase tracking-wider text-[11px]">
            Insignias preconceptuales:
          </span>
          <InsigniaPreconceptual porcentaje={85} origen="ia" />
          <InsigniaPreconceptual porcentaje={65} origen="ia" />
          <InsigniaPreconceptual porcentaje={40} origen="local" />
          <InsigniaPreconceptual />
        </div>
        <span className="text-[11px] text-stone-500">
          Criterios: Responde · Argumenta · Evidencia · Sintaxis
        </span>
      </div>

      {esAdmin && (
        <SeccionClavesDocentes adminUid={perfil.uid} onCopiarClave={copiarClave} />
      )}

      {/* FORMULARIO: CURSO + NOMBRE DEL ESTUDIANTE + CLAVE */}
      <form
        onSubmit={handleAgregarEstudiante}
        className="bg-white/90 border border-stone-200 p-6 rounded-sm shadow-sm mb-10"
      >
        <h2 className="font-display text-xl text-ink mb-4">Registrar Estudiante</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <input
              type="text"
              list="lista-cursos-existentes"
              value={cursoInput}
              onChange={(e) => setCursoInput(e.target.value)}
              placeholder="Curso (ej: 3°A, 4°B)"
              aria-label="Curso"
              className="w-full border border-stone-300 rounded-sm px-4 py-2.5 text-sm font-sans uppercase focus:outline-none focus:border-crimson"
              required
            />
            <datalist id="lista-cursos-existentes">
              {cursos.map((c) => (
                <option key={c.id} value={c.grupo} />
              ))}
            </datalist>
          </div>

          <input
            type="text"
            value={nombreEstudiante}
            onChange={(e) => setNombreEstudiante(e.target.value)}
            placeholder="Nombre del estudiante"
            aria-label="Nombre del estudiante"
            className="border border-stone-300 rounded-sm px-4 py-2.5 text-sm font-sans focus:outline-none focus:border-crimson"
            required
          />

          <input
            type="text"
            value={claveOpcional}
            onChange={(e) => setClaveOpcional(e.target.value)}
            placeholder="Clave (opcional, se genera sola)"
            aria-label="Clave opcional"
            className="border border-stone-300 rounded-sm px-4 py-2.5 text-sm font-sans uppercase focus:outline-none focus:border-crimson"
          />

          <button
            type="submit"
            disabled={creando}
            className="bg-crimson text-white font-sans text-xs font-bold uppercase tracking-widest py-2.5 px-6 rounded-sm hover:bg-ink transition-colors disabled:opacity-50"
          >
            {creando ? 'Registrando...' : 'Agregar Estudiante'}
          </button>
        </div>
        {aviso && (
          <p role="status" className="text-emerald-800 text-xs mt-3 font-sans">
            {aviso}
          </p>
        )}
        {error && (
          <p role="alert" className="text-crimson text-xs mt-3 font-sans">
            {error}
          </p>
        )}
      </form>

      {/* FILTRO Y LISTA DE CURSOS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <h2 className="font-display text-lg text-ink">
          Cursos activos ({cursosFiltrados.length}
          {filtroCurso.trim() ? ` de ${cursos.length}` : ''})
        </h2>
        {cursos.length > 1 && (
          <input
            type="search"
            value={filtroCurso}
            onChange={(e) => setFiltroCurso(e.target.value)}
            placeholder="Filtrar por grupo (ej. 3°A)..."
            aria-label="Filtrar por grupo"
            className="border border-stone-300 bg-white/90 rounded-sm px-3 py-1.5 text-xs font-sans focus:outline-none focus:border-crimson"
          />
        )}
      </div>

      {loading ? (
        <p className="text-stone-500 font-serif italic">Cargando cursos...</p>
      ) : cursos.length === 0 ? (
        <p className="text-stone-500 font-serif italic">
          Aún no hay cursos. Registra a tu primer estudiante arriba y el curso se creará automáticamente.
        </p>
      ) : cursosFiltrados.length === 0 ? (
        <p className="text-stone-500 font-serif italic">
          No hay cursos que coincidan con &ldquo;{filtroCurso.trim()}&rdquo;.
        </p>
      ) : (
        <div className="space-y-6">
          {cursosFiltrados.map((curso) => (
            <div
              key={curso.id}
              className={eliminandoId === curso.id ? 'opacity-60 pointer-events-none' : ''}
            >
              <TarjetaCurso
                curso={curso}
                refreshKey={refreshKey}
                onCopiarClave={copiarClave}
                onEliminarCurso={handleEliminarCurso}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}