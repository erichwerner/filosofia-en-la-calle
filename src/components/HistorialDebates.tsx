import { useEffect, useState } from 'react';
import { obtenerMisDebates } from '../services/dbService';
import type { DebateGuardado } from '../services/dbService';
import { useAppStore } from '../store';

export default function HistorialDebates() {
  // Le decimos a React exactamente qué tipo de datos vamos a guardar (sin usar 'any')
  const [debates, setDebates] = useState<DebateGuardado[]>([]);
  const [cargando, setCargando] = useState(true);
  const [debateExpandido, setDebateExpandido] = useState<string | null>(null);
  const setStage = useAppStore((state) => state.setStage);

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const datos = await obtenerMisDebates();
        setDebates(datos);
      } catch (error) {
        console.error(error);
      } finally {
        setCargando(false);
      }
    };
    cargarDatos();
  }, []);

  return (
    <div className="min-h-screen bg-parchment p-8 pb-24 animate-fade-in-up">
      <div className="max-w-5xl mx-auto">
        <header className="mb-10 flex justify-between items-end border-b border-stone-300 pb-4">
          <div>
            <span className="text-crimson font-sans text-xs tracking-widest uppercase block mb-2">
              Tu Archivo Personal
            </span>
            <h1 className="font-display text-4xl text-ink">Mis Debates</h1>
          </div>
          <button 
            onClick={() => setStage('inicio')}
            className="text-stone-500 hover:text-crimson transition-colors font-sans text-xs uppercase tracking-widest"
          >
            Volver al Inicio
          </button>
        </header>

        {cargando ? (
          <p className="text-center font-serif text-stone-500 italic mt-20">Buscando en los archivos del Ágora...</p>
        ) : debates.length === 0 ? (
          <div className="text-center bg-white p-12 rounded-sm border border-stone-200 shadow-sm mt-10">
            <p className="font-serif text-lg text-ink mb-4">Aún no has guardado ningún debate finalizado.</p>
            <button 
              onClick={() => setStage('seleccionar')} 
              className="bg-ink text-parchment px-6 py-2 font-sans text-xs uppercase tracking-widest rounded-sm hover:bg-crimson transition-colors"
            >
              Ir a debatir
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {debates.map((debate) => (
              <div key={debate.id} className="bg-white border border-stone-300 rounded-sm shadow-sm overflow-hidden">
                <div 
                  className="p-6 cursor-pointer hover:bg-stone-50 transition-colors flex justify-between items-center"
                  onClick={() => setDebateExpandido(debateExpandido === debate.id ? null : debate.id)}
                >
                  <div>
                    <h3 className="font-display text-2xl text-ink">{debate.nombreSesion}</h3>
                    <p className="font-sans text-xs text-stone-500 uppercase tracking-widest mt-1">
                      {/* Firebase guarda la fecha como un Timestamp especial, lo convertimos a fecha normal */}
                      {debate.fechaCreacion?.toDate().toLocaleDateString('es-ES', { 
                        day: 'numeric', 
                        month: 'long', 
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                  <span className="text-crimson font-sans text-xs font-bold tracking-widest">
                    {debateExpandido === debate.id ? 'CERRAR ▲' : 'VER DEBATE ▼'}
                  </span>
                </div>

                {debateExpandido === debate.id && (
                  <div className="p-6 border-t border-stone-200 bg-stone-50/50">
                    <div className="mb-8 p-4 bg-parchment/50 border-l-4 border-crimson italic font-serif text-sm">
                      <span className="block font-sans text-xs font-bold text-crimson uppercase not-italic mb-1">
                        Tu Postura Inicial:
                      </span>
                      {debate.reflexion}
                    </div>

                    <div className="space-y-6">
                      {debate.turnos?.map((turno, i) => (
                        <div key={turno.id || i} className="space-y-4">
                          <div className="pl-4 border-l-2 border-stone-300">
                            <span className="text-[10px] font-sans font-bold text-stone-500 uppercase block">Bancada Kantiana</span>
                            <p className="font-serif text-sm text-ink">{turno.leftResponse}</p>
                          </div>
                          
                          <div className="pl-4 border-l-2 border-crimson ml-4 bg-white p-2 shadow-sm rounded-sm">
                            <span className="text-[10px] font-sans font-bold text-crimson uppercase block">Tu Argumento</span>
                            <p className="font-serif text-sm text-ink">{turno.studentIdea}</p>
                          </div>
                          
                          <div className="pl-4 border-l-2 border-stone-300">
                            <span className="text-[10px] font-sans font-bold text-stone-500 uppercase block">Bancada Utilitarista</span>
                            <p className="font-serif text-sm text-ink">{turno.rightResponse}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    {/* Aquí más adelante agregaremos el botón para exportar este debate a PDF */}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}