import { API_URLS, solicitar } from './api';

function construirQuery(filtros = {}) {
  const params = new URLSearchParams();
  if (filtros.categoria) params.set('categoria', filtros.categoria);
  if (filtros.oferta !== undefined && filtros.oferta !== null) {
    params.set('oferta', String(filtros.oferta));
  }
  const query = params.toString();
  return query ? `?${query}` : '';
}

export function listarProductosAPI(filtros = {}) {
  return solicitar(API_URLS.catalogo, `/api/productos${construirQuery(filtros)}`);
}

export function guardarProductoAPI(producto, id = null) {
  return solicitar(API_URLS.catalogo, id == null ? '/api/productos' : `/api/productos/${id}`, {
    method: id == null ? 'POST' : 'PUT',
    body: JSON.stringify(producto),
  });
}

export function ajustarStockProductoAPI(id, delta) {
  return solicitar(API_URLS.catalogo, `/api/productos/${id}/stock`, {
    method: 'PATCH',
    body: JSON.stringify({ delta }),
  });
}

export function eliminarProductoAPI(id) {
  return solicitar(API_URLS.catalogo, `/api/productos/${id}`, { method: 'DELETE' });
}
