export const DOMINIO_INTERNO = 'clase.com';

export const normalizarIdentificador = (valor: string): string => {
  const limpio = valor.trim().toLowerCase();
  if (limpio.includes('@')) return limpio;
  const sinAcentos = limpio
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '');
  return `${sinAcentos}@${DOMINIO_INTERNO}`;
};

export const derivarPasswordDesdeClave = (claveLimpia: string): string =>
  claveLimpia.length >= 6 ? claveLimpia : `${claveLimpia}-AGORA`;

export const generarCodigoAleatorio = (prefijo: string): string => {
  const caracteres = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const prefijoLimpio = prefijo.replace(/\s+/g, '').toUpperCase().slice(0, 4) || 'FILO';
  let codigo = `${prefijoLimpio}-`;
  for (let i = 0; i < 4; i++) {
    codigo += caracteres.charAt(Math.floor(Math.random() * caracteres.length));
  }
  return codigo;
};