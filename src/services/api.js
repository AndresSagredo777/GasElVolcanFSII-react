const env = import.meta.env;

export const API_URLS = {
  auth: env.VITE_AUTH_API_URL || 'http://localhost:9090',
  catalogo: env.VITE_CATALOGO_API_URL || 'http://localhost:9091',
  usuarios: env.VITE_USUARIOS_API_URL || 'http://localhost:9092',
  formulario: env.VITE_FORMULARIO_API_URL || 'http://localhost:9093',
  pago: env.VITE_PAGO_API_URL || 'http://localhost:9094',
  pedido: env.VITE_PEDIDO_API_URL || 'http://localhost:9095',
};

function mensajeError(resultado, status) {
  if (resultado?.error) return resultado.error;
  if (resultado?.message) return resultado.message;
  if (status === 401) return 'Sesión inválida o expirada.';
  if (status === 403) return 'No tienes permisos para realizar esta acción.';
  return `Error HTTP ${status}`;
}

export async function solicitar(url, ruta, opciones = {}) {
  const token = sessionStorage.getItem('token');
  const headers = { ...(opciones.headers || {}) };

  if (opciones.body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = 'Bearer ' + token;

  const respuesta = await fetch(url + ruta, { ...opciones, headers });
  const texto = await respuesta.text();
  let resultado = null;

  if (texto) {
    try {
      resultado = JSON.parse(texto);
    } catch {
      resultado = { error: texto };
    }
  }

  if (!respuesta.ok) {
    const error = new Error(mensajeError(resultado, respuesta.status));
    error.status = respuesta.status;
    throw error;
  }

  return resultado;
}
