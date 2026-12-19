import { useState, useEffect } from 'react';
import {
  obtenerEstudiantesAutorizados,
  cambiarEstadoEstudianteAutorizado,
  eliminarEstudianteAutorizado,
  type Curso,
  type EstudianteAutorizado
} from '../../services/habitatService';
import DetalleProgresoEstudiante from './DetalleProgresoEstudiante';

interface TarjetaCursoProps {
  curso: Curso;
  refreshKey: number;
  onCopiarClave: (clave: string) => void;
  onEliminarCurso: (curso: Curso) => void;
}

export default function TarjetaCurso({
  curso,
  refreshKey,
  onCopiarClave,
  onEliminarCurso
}: TarjetaCursoProps) {
  const [abierto, setAbierto] = useState(true);
  const [estudiantes, setEstudiantes] = useState<EstudianteAutorizado[]>([]);
  const [cargando, setCargando] = useState(true);
  const [estudianteAbiertoUid, setEstudianteAbiertoUid] = useState<string | null>(null);
  const [listaCopiada, setListaCopiada] = useState(false);

  useEffect(() => {
    let montado = true;
    obtenerEstudiantesAutorizados(curso.id)
      .then((lista) => {
        if (montado) setEstudiantes(lista);
      })
      .catch((err) => console.error(err))
      .finally(() => {
        if (montado) setCargando(false);
      });

    return () => {
      montado = false;
    };
  }, [curso.id, refreshKey]);

  const handleToggleEstado = async (est: EstudianteAutorizado) => {
    try {
      await cambiarEstadoEstudianteAutorizado(est.id, !est.activa);
      setEstudiantes((prev) =>
        prev.map((item) => (item.id === est.id ? { ...item, activa: !item.activa } : item))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleEliminar = async (est: EstudianteAutorizado) => {
    if (!window.confirm(`¿Eliminar a "${est.nombre}" y desactivar su clave "${est.clave}"?`)) return;
    try {
      await eliminarEstudianteAutorizado(est.id);
      setEstudiantes((prev) => prev.filter((item) => item.id !== est.id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleCopiarListaCompleta = async () => {
    if (estudiantes.length === 0) return;

    const encabezado = `Curso ${curso.grupo} - ${curso.nombre || 'Filosofía'}`;
    const filas = estudiantes.map((est) => `${est.nombre}\t${est.clave}`);
    const texto = [encabezado, 'Nombre\tClave', ...filas].join('\n');

    try {
      await navigator.clipboard.writeText(texto);
      setListaCopiada(true);
      setTimeout(() => setListaCopiada(false), 2000);
    } catch (err) {
      console.error('Error al copiar la lista:', err);
      alert('No se pudo copiar la lista al portapapeles.');
    }
  };

  const toggleProgreso = (uid: string) => {
    setEstudianteAbiertoUid((prev) => (prev === uid ? null : uid));
  };

  return (
    <div className="bg-white border border-stone-200 p-6 rounded-sm shadow-sm flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row justify-between items-start gap-3 border-b border-stone-100 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="bg-ink text-parchment font-mono text-xs font-bold px-2.5 py-1 rounded-sm">
            {curso.grupo}
          </span>
          <div>
            <h3 className="font-display text-xl text-ink leading-tight">
              {curso.nombre || 'Filosofía'}
            </h3>
            <p className="text-xs text-stone-500 font-sans">
              Estudiantes registrados: <strong>{estudiantes.length}</strong>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-sans">
          {estudiantes.length > 0 && (
            <button
              type="button"
              onClick={handleCopiarListaCompleta}
              className={`px-2.5 py-1 rounded-sm border font-semibold transition-colors ${
                listaCopiada
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : 'bg-parchment/70 border-stone-300 text-ink hover:border-crimson hover:text-crimson'
              }`}
            >
              {listaCopiada ? '¡Lista copiada!' : 'Copiar lista'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setAbierto((prev) => !prev)}
            className="text-ink hover:text-crimson underline font-semibold"
          >
            {abierto ? 'Ocultar lista' : 'Ver lista'}
          </button>
          <button
            type="button"
            onClick={() => onEliminarCurso(curso)}
            className="text-crimson hover:text-red-900 font-semibold"
          >
            Eliminar curso
          </button>
        </div>
      </div>

      {abierto && (
        <div className="bg-stone-50/80 p-3 rounded-sm border border-stone-200/80">
          {cargando ? (
            <p className="text-xs text-stone-500 italic">Cargando estudiantes...</p>
          ) : estudiantes.length === 0 ? (
            <p className="text-xs text-stone-500 italic">
              Aún no hay estudiantes registrados en {curso.grupo}. Agrégalos desde el formulario superior.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {estudiantes.map((est) => {
                const tieneCuenta = Boolean(est.uidVinculado);
                const mostrarDetalle = tieneCuenta && estudianteAbiertoUid === est.uidVinculado;

                return (
                  <li
                    key={est.id}
                    className="text-xs bg-white px-3.5 py-2.5 border border-stone-200 rounded-sm"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-sans font-semibold text-ink">{est.nombre}</span>
                          <span className="font-mono font-bold text-crimson bg-parchment px-1.5 py-0.5 rounded-sm border border-stone-200">
                            {est.clave}
                          </span>
                          <span
                            className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded-sm ${
                              !est.activa
                                ? 'bg-stone-200 text-stone-600'
                                : tieneCuenta
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {!est.activa ? 'Cerrada' : tieneCuenta ? 'Ingresó' : 'Pendiente'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 flex-shrink-0 font-sans">
                        <button
                          type="button"
                          onClick={() => onCopiarClave(est.clave)}
                          className="text-ink hover:text-crimson underline"
                        >
                          Copiar clave
                        </button>
                        {tieneCuenta && est.uidVinculado && (
                          <button
                            type="button"
                            onClick={() => toggleProgreso(est.uidVinculado!)}
                            className="text-ink hover:text-crimson font-semibold underline"
                          >
                            {mostrarDetalle ? 'Ocultar progreso' : 'Ver progreso'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleToggleEstado(est)}
                          className="text-stone-500 hover:text-ink"
                        >
                          {est.activa ? 'Cerrar' : 'Abrir'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEliminar(est)}
                          className="text-crimson hover:text-red-900 font-semibold"
                        >
                          Quitar
                        </button>
                      </div>
                    </div>

                    {mostrarDetalle && est.uidVinculado && (
                      <DetalleProgresoEstudiante uid={est.uidVinculado} nombre={est.nombre} />
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}