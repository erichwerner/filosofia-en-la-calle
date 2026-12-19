export { DOMINIO_INTERNO, normalizarIdentificador } from './habitat/utils';
export {
  obtenerOCrearPerfilUsuario,
  ingresarConNombreYClave,
  type UserRole,
  type UserProfile
} from './habitat/authService';
export {
  generarClaveDocente,
  obtenerClavesDocentes,
  cambiarEstadoClaveDocente,
  eliminarClaveDocente,
  type ClaveDocente
} from './habitat/clavesDocentesService';
export {
  crearCurso,
  obtenerCursosDocente,
  cambiarEstadoCurso,
  eliminarCurso,
  obtenerEstudiantesDeCurso,
  eliminarEstudianteDeCurso,
  unirseACursoPorClave,
  type Curso
} from './habitat/cursosService';
export {
  crearEstudianteAutorizado,
  obtenerEstudiantesAutorizados,
  cambiarEstadoEstudianteAutorizado,
  eliminarEstudianteAutorizado,
  type EstudianteAutorizado
} from './habitat/estudiantesService';