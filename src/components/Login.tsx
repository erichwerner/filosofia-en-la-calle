import React, { useState } from 'react';
import { auth } from '../services/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';

interface LoginProps {
  onLoginSuccess: () => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  // Ahora guardamos un 'nombre' en lugar de un correo
  const [nombre, setNombre] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // AQUÍ ESTÁ LA MAGIA: 
    // 1. Quitamos espacios extra a los lados (trim)
    // 2. Lo pasamos todo a minúsculas (toLowerCase)
    // 3. Quitamos los espacios entre nombre y apellido (replace)
    // 4. Le agregamos el dominio ficticio
    const correoGenerado = nombre.trim().toLowerCase().replace(/\s+/g, '') + '@clase.com';

    try {
      if (isRegistering) {
        await createUserWithEmailAndPassword(auth, correoGenerado, password);
      } else {
        await signInWithEmailAndPassword(auth, correoGenerado, password);
      }
      onLoginSuccess();
    } catch (err: unknown) {
      console.error(err);
      
      // CORRECCIÓN ESLINT: Le damos un tipo seguro en lugar de "any"
      const errorAuth = err as { code?: string };
      
      if (errorAuth.code === 'auth/invalid-credential' || errorAuth.code === 'auth/wrong-password') {
        setError('Datos incorrectos. Revisa tu nombre y contraseña.');
      } else if (errorAuth.code === 'auth/email-already-in-use') {
        setError('Este nombre ya está registrado. Haz clic en "Entrar a mi cuenta".');
      } else if (errorAuth.code === 'auth/weak-password') {
        setError('La contraseña debe tener al menos 6 caracteres.');
      } else {
        setError('Ocurrió un error de conexión al Ágora.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white p-8 md:p-12 rounded-sm shadow-2xl border border-stone-200 w-[90%] max-w-md animate-fade-in-up">
      <div className="text-center mb-8">
        <span className="text-crimson font-sans text-xs tracking-widest uppercase mb-2 block">
          Acceso al Ágora
        </span>
        <h2 className="font-display text-3xl text-ink">Filosofía en la Calle</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block font-sans text-xs font-bold text-stone-500 uppercase tracking-wide mb-2">
            Nombre y Apellido
          </label>
          <input
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ej: Juan Perez"
            className="w-full px-4 py-3 bg-stone-50 border border-stone-300 rounded-sm focus:outline-none focus:border-crimson focus:ring-1 focus:ring-crimson font-serif text-ink"
            required
          />
        </div>

        <div>
          <label className="block font-sans text-xs font-bold text-stone-500 uppercase tracking-wide mb-2">
            Contraseña
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mínimo 6 caracteres"
            className="w-full px-4 py-3 bg-stone-50 border border-stone-300 rounded-sm focus:outline-none focus:border-crimson focus:ring-1 focus:ring-crimson font-serif text-ink"
            required
            minLength={6}
          />
        </div>

        {error && (
          <div className="p-3 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm font-sans">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading || nombre.trim().length === 0 || password.length < 6}
          className="w-full bg-ink text-parchment py-4 font-sans uppercase tracking-widest text-xs hover:bg-stone-800 transition-colors rounded-sm disabled:opacity-50"
        >
          {isLoading ? 'Conectando...' : isRegistering ? 'Crear mi espacio' : 'Entrar a mi cuenta'}
        </button>
      </form>

      <div className="mt-8 text-center">
        <button
          type="button"
          onClick={() => {
            setIsRegistering(!isRegistering);
            setError('');
          }}
          className="text-stone-500 hover:text-crimson transition-colors font-sans text-xs uppercase tracking-widest"
        >
          {isRegistering ? 'Ya tengo una cuenta -> Entrar' : 'Soy estudiante nuevo -> Registrarme'}
        </button>
      </div>
    </div>
  );
}