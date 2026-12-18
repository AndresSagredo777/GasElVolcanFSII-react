import { API_URLS, solicitar } from './api';

export function iniciarSesionAPI(email, password) {
  return solicitar(API_URLS.auth, '/auth/login', {
    method: 'POST',
    body: JSON.stringify({ correo: email, password }),
  });
}

export function registrarUsuarioAPI(usuario) {
  return solicitar(API_URLS.auth, '/auth/registro', {
    method: 'POST',
    body: JSON.stringify({
      nombre: usuario.nombre,
      correo: usuario.email,
      telefono: usuario.telefono,
      direccion: usuario.direccion,
      password: usuario.password,
    }),
  });
}

export function validarTokenAPI() {
  return solicitar(API_URLS.auth, '/auth/validar', { method: 'POST' });
}
