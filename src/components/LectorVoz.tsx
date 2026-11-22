import { useState, useEffect, useRef } from 'react';

interface LectorVozProps {
  texto: string;
}

export default function LectorVoz({ texto }: LectorVozProps) {
  const synth = window.speechSynthesis;
  
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [voicesLoaded, setVoicesLoaded] = useState(() => synth.getVoices().length > 0);
  
  // Guardamos las referencias de cada párrafo para que el navegador no las borre de su memoria
  const utterancesRef = useRef<SpeechSynthesisUtterance[]>([]);

  useEffect(() => {
    const updateVoices = () => {
      if (synth.getVoices().length > 0) {
        setVoicesLoaded(true);
      }
    };
    
    synth.addEventListener('voiceschanged', updateVoices);
    
    return () => {
      synth.removeEventListener('voiceschanged', updateVoices);
      synth.cancel(); 
    };
  }, [synth]);

  const getSpanishVoice = () => {
    const voices = synth.getVoices();
    return voices.find(v => v.lang === 'es-CL') || 
           voices.find(v => v.lang.startsWith('es-419')) || 
           voices.find(v => v.lang.startsWith('es-MX')) || 
           voices.find(v => v.lang.startsWith('es-ES')) || 
           voices.find(v => v.lang.startsWith('es')) || 
           voices[0];
  };

  const handlePlay = () => {
    if (isPaused) {
      synth.resume();
      setIsPaused(false);
      setIsSpeaking(true);
      return;
    }

    // 1. Cancelamos cualquier lectura anterior
    synth.cancel(); 
    utterancesRef.current = [];

    // 2. Le damos 100ms al navegador para "respirar" (Soluciona el bug de silencio en Chrome)
    setTimeout(() => {
      // 3. Dividimos el texto largo en párrafos (Soluciona el bug de los 15 segundos)
      const chunks = texto
        .split('\n')
        .map(t => t.replace(/[*_«»"']/g, ' ').trim())
        .filter(t => t.length > 0);
      
      if (chunks.length === 0) return;

      const spanishVoice = getSpanishVoice();

      // 4. Ponemos cada párrafo en la cola de reproducción
      chunks.forEach((chunk, index) => {
        const utterance = new SpeechSynthesisUtterance(chunk);
        
        if (spanishVoice) {
          utterance.voice = spanishVoice;
        }
        
        utterance.lang = 'es-CL'; 
        utterance.rate = 0.9; 
        utterance.pitch = 1;
        utterance.volume = 1;

        // Si es el primer párrafo, marcamos que empezó a hablar
        if (index === 0) {
          utterance.onstart = () => {
            setIsSpeaking(true);
            setIsPaused(false);
          };
        }

        // Si es el último párrafo, marcamos que terminó
        if (index === chunks.length - 1) {
          utterance.onend = () => {
            setIsSpeaking(false);
            setIsPaused(false);
          };
        }
        
        utterance.onerror = (e) => {
          // Ignoramos el error si fue porque el usuario apretó "Detener"
          if (e.error !== 'interrupted' && e.error !== 'canceled') {
              console.error("Error en LectorVoz:", e);
              setIsSpeaking(false);
              setIsPaused(false);
          }
        };

        utterancesRef.current.push(utterance);
        synth.speak(utterance); // El navegador los reproducirá uno tras otro automáticamente
      });
    }, 100);
  };

  const handlePause = () => {
    synth.pause();
    setIsPaused(true);
    setIsSpeaking(false);
  };

  const handleStop = () => {
    synth.cancel();
    setIsSpeaking(false);
    setIsPaused(false);
  };

  if (!voicesLoaded && synth.getVoices().length === 0) {
    return <div className="text-xs text-stone-500 italic font-sans tracking-widest uppercase">Cargando motor de voz...</div>;
  }

  return (
    <div className="flex items-center gap-3 bg-stone-100 p-3 rounded-sm border border-stone-200 shadow-sm w-fit mb-6">
      <span className="text-xs font-sans uppercase tracking-widest text-stone-600 font-bold">Escuchar lectura:</span>
      
      {!isSpeaking ? (
        <button onClick={handlePlay} className="p-2 bg-ink text-white rounded-full hover:bg-crimson transition-colors shadow-sm" title="Reproducir">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" /></svg>
        </button>
      ) : (
        <button onClick={handlePause} className="p-2 bg-crimson text-white rounded-full hover:bg-stone-800 transition-colors shadow-sm" title="Pausar">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
        </button>
      )}
      
      {(isSpeaking || isPaused) && (
        <button onClick={handleStop} className="p-2 bg-white text-stone-700 rounded-full hover:bg-stone-200 transition-colors shadow-sm border border-stone-300" title="Detener">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V8a1 1 0 00-1-1H8z" clipRule="evenodd" /></svg>
        </button>
      )}
    </div>
  );
}