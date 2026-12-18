import { API_URLS, solicitar } from './api';
import { normalizarUsuario, rolBackend } from '../utils/usuarios';

export function listarUsuariosAPI() {
  return solicitar(API_URLS.usuarios, '/api/usuarios')
    .then((usuarios) => (usuarios || []).map(normalizarUsuario));
}

export function obtenerPerfilAPI() {
  return solicitar(API_URLS.usuarios, '/api/usuarios/perfil')
    .then(normalizarUsuario);
}

export function actualizarPerfilAPI(perfil) {
  return solicitar(API_URLS.usuarios, '/api/usuarios/perfil', {
    method: 'PUT',
    body: JSON.stringify({
      nombre: perfil.nombre,
      telefono: perfil.telefono || null,
      direccion: perfil.direccion || null,
    }),
  }).then(normalizarUsuario);
}

export function crearUsuarioAPI(usuario) {
  return solicitar(API_URLS.usuarios, '/api/usuarios', {
    method: 'POST',
    body: JSON.stringify({
      nombre: usuario.nombre,
      correo: usuario.email,
      telefono: usuario.telefono || null,
      direccion: usuario.direccion || null,
      password: usuario.password,
      rol: rolBackend(usuario.rol),
    }),
  }).then(normalizarUsuario);
}

export function actualizarUsuarioAPI(id, usuario) {
  return solicitar(API_URLS.usuarios, `/api/usuarios/${id}`, {
    method: 'PUT',
    body: JSON.stringify({
      nombre: usuario.nombre,
      telefono: usuario.telefono || null,
      direccion: usuario.direccion || null,
    }),
  }).then(normalizarUsuario);
}

export function actualizarRolUsuarioAPI(id, rol) {
  return solicitar(API_URLS.usuarios, `/api/usuarios/${id}/rol`, {
    method: 'PATCH',
    body: JSON.stringify({ rol: rolBackend(rol) }),
  }).then(normalizarUsuario);
}

export function eliminarUsuarioAPI(id) {
  return solicitar(API_URLS.usuarios, `/api/usuarios/${id}`, { method: 'DELETE' });
}
