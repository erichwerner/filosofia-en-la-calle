import { useState, type FormEvent } from 'react';
import { ingresarConNombreYClave, type UserProfile } from '../services/habitatService';

interface LoginProps {
  onAuthStart: () => void;
  onAuthEnd: () => void;
  onLoginSuccess: (perfil: UserProfile) => void;
}

export default function Login({ onAuthStart, onAuthEnd, onLoginSuccess }: LoginProps) {
  const [identificador, setIdentificador] = useState('');
  const [clave, setClave] = useState('');
  const [mostrarClave, setMostrarClave] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setCargando(true);
    onAuthStart();

    try {
      const perfil = await ingresarConNombreYClave(identificador, clave);
      onLoginSuccess(perfil);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        setError('Nombre o clave incorrectos.');
      } else {
        setError(err instanceof Error ? err.message : 'No se pudo ingresar. Verifica tus datos.');
      }
      onAuthEnd();
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="w-full max-w-md px-4">
      <div className="relative overflow-hidden rounded-2xl border border-white/25 bg-white/10 p-8 sm:p-10 shadow-[0_25px_70px_-15px_rgba(0,0,0,0.65)] backdrop-blur-xl">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent" />

        <div className="text-center mb-8">
          <span className="inline-block text-[10px] font-sans font-bold uppercase tracking-[0.28em] text-amber-200/90 mb-2">
            Acceso al Ágora
          </span>
          <h1 className="font-display text-3xl text-white tracking-wide drop-shadow-sm">
            Filosofía en la Calle
          </h1>
          <p className="font-serif text-sm text-white/75 mt-2 italic">
            Ingresa con tu nombre y tu clave personal de acceso
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-[11px] font-sans font-semibold uppercase tracking-widest text-white/80 mb-2">
              Nombre y Apellido
            </label>
            <input
              type="text"
              value={identificador}
              onChange={(e) => setIdentificador(e.target.value)}
              placeholder="Ej: Matías Rojas"
              required
              className="w-full rounded-xl border border-white/20 bg-white/15 px-4 py-3 text-sm text-white placeholder-white/50 backdrop-blur-md transition-all focus:border-amber-200/70 focus:bg-white/20 focus:outline-none focus:ring-2 focus:ring-amber-200/30"
            />
          </div>

          <div>
            <label className="block text-[11px] font-sans font-semibold uppercase tracking-widest text-white/80 mb-2">
              Clave personal de acceso
            </label>
            <div className="relative">
              <input
                type={mostrarClave ? 'text' : 'password'}
                value={clave}
                onChange={(e) => setClave(e.target.value)}
                placeholder="Ej: 3A-8X2P"
                required
                className="w-full rounded-xl border border-white/20 bg-white/15 px-4 py-3 pr-16 text-sm text-white placeholder-white/50 backdrop-blur-md transition-all focus:border-amber-200/70 focus:bg-white/20 focus:outline-none focus:ring-2 focus:ring-amber-200/30"
              />
              <button
                type="button"
                onClick={() => setMostrarClave((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-sans uppercase tracking-wider text-white/70 hover:text-white transition-colors"
              >
                {mostrarClave ? 'Ocultar' : 'Ver'}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-red-300/40 bg-red-950/40 px-4 py-2.5 text-xs text-red-100 backdrop-blur-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={cargando}
            className="w-full rounded-xl border border-white/30 bg-crimson/85 py-3.5 font-sans text-xs font-bold uppercase tracking-[0.2em] text-white shadow-lg backdrop-blur-md transition-all hover:bg-crimson hover:shadow-crimson/30 active:scale-[0.99] disabled:opacity-50"
          >
            {cargando ? 'Verificando clave...' : 'Entrar al Ágora'}
          </button>

          <p className="text-center font-sans text-[11px] text-white/60 leading-relaxed pt-1">
            No necesitas registrarte: tu progreso se guarda automáticamente en la nube con tu clave.
          </p>
        </form>
      </div>
    </div>
  );
}