import { useState, useEffect, type FormEvent } from 'react';
import {
  generarClaveDocente,
  obtenerClavesDocentes,
  cambiarEstadoClaveDocente,
  eliminarClaveDocente,
  type ClaveDocente
} from '../../services/habitatService';

interface SeccionClavesDocentesProps {
  adminUid: string;
  onCopiarClave: (clave: string) => void;
}

export default function SeccionClavesDocentes({
  adminUid,
  onCopiarClave
}: SeccionClavesDocentesProps) {
  const [clavesDocentes, setClavesDocentes] = useState<ClaveDocente[]>([]);
  const [etiquetaDocente, setEtiquetaDocente] = useState('');
  const [claveDocenteOpcional, setClaveDocenteOpcional] = useState('');
  const [creando, setCreando] = useState(false);
  const [ocupadoId, setOcupadoId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    let montado = true;
    obtenerClavesDocentes()
      .then((lista) => {
        if (montado) setClavesDocentes(lista);
      })
      .catch((err) => {
        console.error(err);
        if (montado) setError('No se pudieron cargar las claves docentes.');
      });
    return () => {
      montado = false;
    };
  }, []);

  const handleGenerar = async (e: FormEvent) => {
    e.preventDefault();
    setCreando(true);
    setError('');
    setAviso('');
    try {
      const nueva = await generarClaveDocente(
        adminUid,
        etiquetaDocente.trim(),
        claveDocenteOpcional.trim()
      );
      setClavesDocentes((prev) => [nueva, ...prev]);
      setEtiquetaDocente('');
      setClaveDocenteOpcional('');
      setAviso(`Clave docente "${nueva.clave}" generada.`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al generar la clave docente.');
    } finally {
      setCreando(false);
    }
  };

  const handleToggle = async (item: ClaveDocente) => {
    if (ocupadoId === item.id) return;
    setOcupadoId(item.id);
    setError('');
    setAviso('');
    try {
      const siguiente = !item.activa;
      await cambiarEstadoClaveDocente(item.id, siguiente);
      setClavesDocentes((prev) =>
        prev.map((c) => (c.id === item.id ? { ...c, activa: siguiente } : c))
      );
      setAviso(`Clave "${item.clave}" ${siguiente ? 'abierta' : 'cerrada'}.`);
    } catch (err) {
      console.error(err);
      setError(`No se pudo actualizar la clave "${item.clave}".`);
    } finally {
      setOcupadoId(null);
    }
  };

  const handleEliminar = async (item: ClaveDocente) => {
    if (ocupadoId === item.id) return;
    if (!window.confirm(`¿Eliminar la clave docente "${item.clave}"?`)) return;
    setOcupadoId(item.id);
    setError('');
    setAviso('');
    try {
      await eliminarClaveDocente(item.id);
      setClavesDocentes((prev) => prev.filter((c) => c.id !== item.id));
      setAviso(`Clave docente "${item.clave}" eliminada.`);
    } catch (err) {
      console.error(err);
      setError(`No se pudo eliminar la clave "${item.clave}".`);
    } finally {
      setOcupadoId(null);
    }
  };

  return (
    <section className="bg-amber-50/80 border border-amber-300/80 p-6 rounded-sm shadow-sm mb-10">
      <span className="text-[10px] font-sans font-bold uppercase tracking-[0.2em] text-amber-800 block">
        Solo Administrador
      </span>
      <h2 className="font-display text-xl text-ink mt-0.5 mb-4">
        Claves de Acceso para Profesores
      </h2>

      <form onSubmit={handleGenerar} className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
        <input
          type="text"
          value={etiquetaDocente}
          onChange={(e) => setEtiquetaDocente(e.target.value)}
          placeholder="Ej: Prof. María González"
          aria-label="Nombre o etiqueta del profesor"
          className="border border-amber-300 bg-white rounded-sm px-4 py-2.5 text-sm font-sans focus:outline-none focus:border-crimson"
        />
        <input
          type="text"
          value={claveDocenteOpcional}
          onChange={(e) => setClaveDocenteOpcional(e.target.value)}
          placeholder="Clave opcional (ej: PROF-FILO)"
          aria-label="Clave docente opcional"
          className="border border-amber-300 bg-white rounded-sm px-4 py-2.5 text-sm font-sans uppercase focus:outline-none focus:border-crimson"
        />
        <button
          type="submit"
          disabled={creando}
          className="bg-ink text-parchment font-sans text-xs font-bold uppercase tracking-widest py-2.5 px-6 rounded-sm hover:bg-crimson transition-colors disabled:opacity-50"
        >
          {creando ? 'Generando...' : 'Generar Clave Profesor'}
        </button>
      </form>

      {aviso && (
        <p role="status" className="text-emerald-800 text-xs mb-3 font-sans">
          {aviso}
        </p>
      )}
      {error && (
        <p role="alert" className="text-crimson text-xs mb-3 font-sans">
          {error}
        </p>
      )}

      {clavesDocentes.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {clavesDocentes.map((item) => {
            const filaOcupada = ocupadoId === item.id;
            return (
              <div
                key={item.id}
                className={`bg-white border border-amber-200 p-3.5 rounded-sm flex items-center justify-between gap-3 ${
                  filaOcupada ? 'opacity-60' : ''
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-crimson tracking-wider">
                      {item.clave}
                    </span>
                    <span
                      className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded-sm ${
                        item.activa
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-stone-200 text-stone-600'
                      }`}
                    >
                      {item.activa ? 'Activa' : 'Cerrada'}
                    </span>
                  </div>
                  <p className="text-xs text-stone-600 truncate mt-0.5">{item.etiqueta}</p>
                  {item.usadaPor.length > 0 && (
                    <p className="text-[11px] text-stone-400 truncate">
                      Usada por: {item.usadaPor.join(', ')}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-3 flex-shrink-0 text-xs font-sans">
                  <button
                    type="button"
                    disabled={filaOcupada}
                    onClick={() => onCopiarClave(item.clave)}
                    className="text-ink hover:text-crimson underline disabled:opacity-40"
                  >
                    Copiar
                  </button>
                  <button
                    type="button"
                    disabled={filaOcupada}
                    onClick={() => handleToggle(item)}
                    className="text-stone-500 hover:text-ink disabled:opacity-40"
                  >
                    {item.activa ? 'Cerrar' : 'Abrir'}
                  </button>
                  <button
                    type="button"
                    disabled={filaOcupada}
                    onClick={() => handleEliminar(item)}
                    className="text-crimson hover:text-red-900 font-semibold disabled:opacity-40"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}