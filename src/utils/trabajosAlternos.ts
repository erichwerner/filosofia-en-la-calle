// src/utils/trabajosAlternos.ts
export interface TrabajoAlterno {
  id: string;
  fecha: string;
  capituloId: string;
  tituloCapitulo: string;
  etapaAlcanzada: string;
  /** Aquí guardas todo el estado actual: reflexión previa, turnos del ágora, ensayo, etc. */
  snapshot: Record<string, unknown>;
}

const STORAGE_KEY = 'filosofia_trabajos_alternos';

export function obtenerTrabajosAlternos(): TrabajoAlterno[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function guardarTrabajoAlterno(trabajo: Omit<TrabajoAlterno, 'id' | 'fecha'>): TrabajoAlterno[] {
  const actuales = obtenerTrabajosAlternos();
  const nuevo: TrabajoAlterno = {
    ...trabajo,
    id: `alt-${Date.now()}`,
    fecha: new Date().toLocaleString('es-CL', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
  };

  const actualizados = [nuevo, ...actuales];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(actualizados));
  return actualizados;
}

export function eliminarTrabajoAlterno(id: string): TrabajoAlterno[] {
  const actualizados = obtenerTrabajosAlternos().filter((t) => t.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(actualizados));
  return actualizados;
}