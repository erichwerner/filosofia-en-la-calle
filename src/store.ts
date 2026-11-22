import { create } from 'zustand';

// 1. Tipos de datos permitidos
export type Stage = 'inicio' | 'seleccionar' | 'reflexionar' | 'leer' | 'historial';

export interface UserProfile {
  uid: string;
  email: string | null;
}

// 2. Definición de la estructura de nuestra tienda
interface AppState {
  // Estado de navegación
  stage: Stage;
  setStage: (stage: Stage) => void;
  
  // Estado del capítulo
  selectedChapterId: string | null;
  setSelectedChapterId: (id: string | null) => void;
  
  // Reflexión inicial del estudiante
  chapterReflection: string;
  setChapterReflection: (reflection: string) => void;
  
  // Estado de autenticación
  user: UserProfile | null;
  setUser: (user: UserProfile | null) => void;
  
  // Nombre de la sesión para guardar el debate
  sessionName: string;
  setSessionName: (name: string) => void;
  
  // Utilidades
  resetFlow: () => void;
}

// 3. Creación de la tienda global (Zustand)
export const useAppStore = create<AppState>((set) => ({
  stage: 'inicio',
  setStage: (stage) => set({ stage }),
  
  selectedChapterId: null,
  setSelectedChapterId: (id) => set({ selectedChapterId: id }),
  
  chapterReflection: '',
  setChapterReflection: (reflection) => set({ chapterReflection: reflection }),
  
  user: null,
  setUser: (user) => set({ user }),
  
  sessionName: '',
  setSessionName: (name) => set({ sessionName: name }),
  
  resetFlow: () => set({ 
    stage: 'seleccionar', // Mandamos al selector de capítulos al reiniciar
    selectedChapterId: null, 
    chapterReflection: '',
    sessionName: '' // Limpiamos el nombre de la sesión
  }),
}));