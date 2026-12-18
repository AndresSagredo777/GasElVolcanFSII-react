import { API_URLS, solicitar } from './api';

export function enviarMensajeAPI(mensaje) {
  return solicitar(API_URLS.formulario, '/api/formularios', {
    method: 'POST',
    body: JSON.stringify({
      nombre: mensaje.nombre,
      email: mensaje.email,
      asunto: mensaje.asunto || null,
      mensaje: mensaje.mensaje,
    }),
  });
}

export function listarMensajesAPI() {
  return solicitar(API_URLS.formulario, '/api/formularios');
}

export function marcarMensajeLeidoAPI(id) {
  return solicitar(API_URLS.formulario, `/api/formularios/${id}/leido`, { method: 'PATCH' });
}

export function eliminarMensajeAPI(id) {
  return solicitar(API_URLS.formulario, `/api/formularios/${id}`, { method: 'DELETE' });
}
