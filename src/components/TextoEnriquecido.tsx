import { useEffect, useMemo, useState } from 'react';
import { cargarGlosarioCapitulo, type TerminoGlosario } from '../data/glosario';
import type { TerminoGlosario as TerminoGlosarioTipo } from '../data/types';

interface TextoEnriquecidoProps {
  texto: string;
  capituloId?: string;
  terminos?: TerminoGlosarioTipo[];
  onTermClick: (termino: TerminoGlosarioTipo) => void;
}

function normalizarTexto(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export default function TextoEnriquecido({
  texto,
  capituloId,
  terminos,
  onTermClick
}: TextoEnriquecidoProps) {
  const [estadoRemoto, setEstadoRemoto] = useState<{
    capituloId?: string;
    items: TerminoGlosario[];
  }>({ capituloId: undefined, items: [] });

  useEffect(() => {
    if (terminos || !capituloId) return;

    let cancelado = false;
    cargarGlosarioCapitulo(capituloId)
      .then((items) => {
        if (!cancelado) {
          setEstadoRemoto({ capituloId, items });
        }
      })
      .catch((error) => {
        console.error('Error al cargar términos del glosario:', error);
        if (!cancelado) {
          setEstadoRemoto({ capituloId, items: [] });
        }
      });

    return () => {
      cancelado = true;
    };
  }, [capituloId, terminos]);

  const terminosActivos = useMemo<TerminoGlosarioTipo[]>(() => {
    if (terminos) return terminos;
    if (capituloId && estadoRemoto.capituloId === capituloId) {
      return estadoRemoto.items;
    }
    return [];
  }, [capituloId, estadoRemoto, terminos]);

  const terminosOrdenados = useMemo(
    () => [...terminosActivos].sort((a, b) => b.term.length - a.term.length),
    [terminosActivos]
  );

  const regex = useMemo(() => {
    const patrones = terminosOrdenados
      .map((t) => t.term.trim())
      .filter((termino) => termino.length > 0)
      .map((termino) => termino.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

    if (patrones.length === 0) return null;

    const union = patrones.join('|');
    return new RegExp(
      `(?<=^|[^a-zA-ZáéíóúÁÉÍÓÚñÑüÜ])(${union})(?=[^a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]|$)`,
      'gi'
    );
  }, [terminosOrdenados]);

  if (!regex || !texto) return <>{texto}</>;

  const partes = texto.split(regex);

  return (
    <>
      {partes.map((parte, index) => {
        const parteNorm = normalizarTexto(parte);
        const encontrado =
          parteNorm.length > 0
            ? terminosOrdenados.find(
                (t) =>
                  normalizarTexto(t.term) === parteNorm ||
                  normalizarTexto(t.title) === parteNorm
              )
            : undefined;

        if (encontrado) {
          return (
            <button
              key={`${index}-${encontrado.term}`}
              type="button"
              onClick={() => onTermClick(encontrado)}
              className="inline text-crimson font-semibold hover:bg-crimson/10 border-b-2 border-crimson/30 hover:border-crimson transition-all px-1 rounded-sm focus:outline-none"
              title={`Ver más sobre ${encontrado.title}`}
            >
              {parte}
            </button>
          );
        }

        return parte;
      })}
    </>
  );
}