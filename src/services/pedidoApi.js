import { API_URLS, solicitar } from './api';

export function crearPedidoAPI(pedido) {
  return solicitar(API_URLS.pedido, '/api/pedidos', {
    method: 'POST',
    body: JSON.stringify(pedido),
  });
}

export function listarMisPedidosAPI() {
  return solicitar(API_URLS.pedido, '/api/pedidos/mis-pedidos');
}

export function listarTodosPedidosAPI() {
  return solicitar(API_URLS.pedido, '/api/pedidos');
}

export function buscarPedidoAPI(id) {
  return solicitar(API_URLS.pedido, `/api/pedidos/${id}`);
}

export function actualizarEstadoPedidoAPI(id, estado) {
  return solicitar(API_URLS.pedido, `/api/pedidos/${id}/estado`, {
    method: 'PATCH',
    body: JSON.stringify({ estado }),
  });
}
