import { useState, type FormEvent } from 'react';
import { unirseACursoPorClave } from '../../services/habitatService';

interface IngresoCursoAlumnoProps {
  uid: string;
  onCursoInscrito: (cursoId: string) => void;
}

export default function IngresoCursoAlumno({ uid, onCursoInscrito }: IngresoCursoAlumnoProps) {
  const [clave, setClave] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const handleUnirse = async (e: FormEvent) => {
    e.preventDefault();
    if (!clave.trim()) return;
    setCargando(true);
    setError('');
    try {
      const curso = await unirseACursoPorClave(uid, clave);
      onCursoInscrito(curso.id);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo validar la clave.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center p-6">
      <div className="bg-parchment border border-stone-300 shadow-xl max-w-md w-full p-8 rounded-sm">
        <span className="text-xs font-sans font-bold uppercase tracking-[0.2em] text-crimson">
          Filosofía en la calle
        </span>
        <h2 className="font-display text-2xl text-ink mt-2 mb-3">Ingresa a tu curso</h2>
        <p className="font-serif text-stone-600 text-sm mb-6">
          Escribe la clave de ingreso que te entregó tu profesor para acceder a las lecturas y al Ágora.
        </p>

        <form onSubmit={handleUnirse} className="space-y-4">
          <input
            type="text"
            value={clave}
            onChange={(e) => setClave(e.target.value)}
            placeholder="Ej: FILO-8K2P"
            className="w-full border border-stone-300 bg-white px-4 py-3 text-center font-mono text-lg uppercase tracking-widest rounded-sm focus:outline-none focus:border-crimson"
            required
          />
          {error && <p className="text-crimson text-xs font-sans text-center">{error}</p>}
          <button
            type="submit"
            disabled={cargando}
            className="w-full bg-ink text-parchment font-sans text-xs font-bold uppercase tracking-widest py-3 rounded-sm hover:bg-crimson transition-colors disabled:opacity-50"
          >
            {cargando ? 'Validando clave...' : 'Entrar al curso'}
          </button>
        </form>
      </div>
    </div>
  );
}