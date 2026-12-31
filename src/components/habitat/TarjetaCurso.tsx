import { useState, useEffect, useRef, type ComponentProps } from 'react';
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

interface EstadoListaEstudiantes {
  clave: string;
  items: EstudianteAutorizado[];
  error: string;
}

type PropsDetalleProgreso = ComponentProps<typeof DetalleProgresoEstudiante>;

export default function TarjetaCurso({
  curso,
  refreshKey,
  onCopiarClave,
  onEliminarCurso
}: TarjetaCursoProps) {
  const claveActual = `${curso.id}:${refreshKey}`;

  const [abierto, setAbierto] = useState(true);
  const [estadoLista, setEstadoLista] = useState<EstadoListaEstudiantes>({
    clave: '',
    items: [],
    error: ''
  });
  const [ocupadoId, setOcupadoId] = useState<string | null>(null);
  const [avisoError, setAvisoError] = useState('');
  const [estudianteAbiertoUid, setEstudianteAbiertoUid] = useState<string | null>(null);
  const [listaCopiada, setListaCopiada] = useState(false);
  const timeoutCopiaRef = useRef<number | null>(null);

  useEffect(() => {
    let montado = true;

    obtenerEstudiantesAutorizados(curso.id)
      .then((lista) => {
        if (montado) {
          setEstadoLista({ clave: claveActual, items: lista, error: '' });
        }
      })
      .catch((err) => {
        console.error(err);
        if (montado) {
          setEstadoLista((prev) => ({
            clave: claveActual,
            items: prev.clave.startsWith(`${curso.id}:`) ? prev.items : [],
            error: 'No se pudieron cargar los estudiantes del curso.'
          }));
        }
      });

    return () => {
      montado = false;
    };
  }, [curso.id, refreshKey, claveActual]);

  useEffect(() => {
    return () => {
      if (timeoutCopiaRef.current !== null) {
        window.clearTimeout(timeoutCopiaRef.current);
      }
    };
  }, []);

  const cargando = estadoLista.clave !== claveActual;
  const estudiantes = estadoLista.items;
  const errorVisible = avisoError || estadoLista.error;

  const actualizarEstudiantes = (
    updater: (prev: EstudianteAutorizado[]) => EstudianteAutorizado[]
  ) => {
    setEstadoLista((prev) => ({
      ...prev,
      items: updater(prev.items)
    }));
  };

  const handleToggleEstado = async (est: EstudianteAutorizado) => {
    if (ocupadoId === est.id) return;
    setOcupadoId(est.id);
    setAvisoError('');
    try {
      const siguienteEstado = !est.activa;
      await cambiarEstadoEstudianteAutorizado(est.id, siguienteEstado);
      actualizarEstudiantes((prev) =>
        prev.map((item) => (item.id === est.id ? { ...item, activa: siguienteEstado } : item))
      );
    } catch (err) {
      console.error(err);
      setAvisoError(`No se pudo actualizar la clave de ${est.nombre}.`);
    } finally {
      setOcupadoId(null);
    }
  };

  const handleEliminar = async (est: EstudianteAutorizado) => {
    if (ocupadoId === est.id) return;
    if (!window.confirm(`¿Eliminar a "${est.nombre}" y desactivar su clave "${est.clave}"?`)) {
      return;
    }
    setOcupadoId(est.id);
    setAvisoError('');
    try {
      await eliminarEstudianteAutorizado(est.id);
      actualizarEstudiantes((prev) => prev.filter((item) => item.id !== est.id));
      if (est.uidVinculado && estudianteAbiertoUid === est.uidVinculado) {
        setEstudianteAbiertoUid(null);
      }
    } catch (err) {
      console.error(err);
      setAvisoError(`No se pudo eliminar a ${est.nombre}.`);
    } finally {
      setOcupadoId(null);
    }
  };

  const handleCopiarListaCompleta = async () => {
    if (estudiantes.length === 0) return;

    const encabezado = `Curso ${curso.grupo} - ${curso.nombre || 'Filosofía'}`;
    const filas = estudiantes.map((est) => `${est.nombre}\t${est.clave}`);
    const texto = [encabezado, 'Nombre\tClave', ...filas].join('\n');

    setAvisoError('');
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard no disponible');
      }
      await navigator.clipboard.writeText(texto);
      setListaCopiada(true);
      if (timeoutCopiaRef.current !== null) {
        window.clearTimeout(timeoutCopiaRef.current);
      }
      timeoutCopiaRef.current = window.setTimeout(() => {
        setListaCopiada(false);
        timeoutCopiaRef.current = null;
      }, 2000);
    } catch (err) {
      console.error('Error al copiar la lista:', err);
      setAvisoError('No se pudo copiar la lista al portapapeles.');
    }
  };

  const toggleProgreso = (uid: string) => {
    setEstudianteAbiertoUid((prev) => (prev === uid ? null : uid));
  };

  const renderDetalleProgreso = (est: EstudianteAutorizado) => {
    if (!est.uidVinculado) return null;
    const propsDetalle = {
      uid: est.uidVinculado,
      nombre: est.nombre
    } as unknown as PropsDetalleProgreso;

    return <DetalleProgresoEstudiante {...propsDetalle} />;
  };

  const ingresadosCount = estudiantes.filter((e) => Boolean(e.uidVinculado)).length;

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
              Registrados: <strong>{estudiantes.length}</strong> · Ingresaron:{' '}
              <strong>{ingresadosCount}</strong>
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

      {errorVisible && (
        <p role="alert" className="text-xs text-crimson font-sans">
          {errorVisible}
        </p>
      )}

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
                const filaOcupada = ocupadoId === est.id;

                return (
                  <li
                    key={est.id}
                    className={`text-xs bg-white px-3.5 py-2.5 border border-stone-200 rounded-sm ${
                      filaOcupada ? 'opacity-60' : ''
                    }`}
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
                          disabled={filaOcupada}
                          onClick={() => onCopiarClave(est.clave)}
                          className="text-ink hover:text-crimson underline disabled:opacity-40"
                        >
                          Copiar clave
                        </button>
                        {tieneCuenta && est.uidVinculado && (
                          <button
                            type="button"
                            disabled={filaOcupada}
                            onClick={() => toggleProgreso(est.uidVinculado!)}
                            className="text-ink hover:text-crimson font-semibold underline disabled:opacity-40"
                          >
                            {mostrarDetalle ? 'Ocultar progreso' : 'Ver progreso'}
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={filaOcupada}
                          onClick={() => handleToggleEstado(est)}
                          className="text-stone-500 hover:text-ink disabled:opacity-40"
                        >
                          {est.activa ? 'Cerrar' : 'Abrir'}
                        </button>
                        <button
                          type="button"
                          disabled={filaOcupada}
                          onClick={() => handleEliminar(est)}
                          className="text-crimson hover:text-red-900 font-semibold disabled:opacity-40"
                        >
                          Quitar
                        </button>
                      </div>
                    </div>

                    {mostrarDetalle && renderDetalleProgreso(est)}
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