import { API_URLS, solicitar } from './api';

export function crearPagoAPI(pedidoId, metodoPago) {
  return solicitar(API_URLS.pago, '/api/pagos', {
    method: 'POST',
    body: JSON.stringify({ pedidoId, metodoPago }),
  });
}

export function listarMisPagosAPI() {
  return solicitar(API_URLS.pago, '/api/pagos/mis-pagos');
}

export function listarTodosPagosAPI() {
  return solicitar(API_URLS.pago, '/api/pagos');
}

export function buscarPagoPorPedidoAPI(pedidoId) {
  return solicitar(API_URLS.pago, `/api/pagos/pedido/${pedidoId}`);
}

export function confirmarPagoAPI(id) {
  return solicitar(API_URLS.pago, `/api/pagos/${id}/confirmar`, { method: 'PATCH' });
}

export function reembolsarPagoAPI(id) {
  return solicitar(API_URLS.pago, `/api/pagos/${id}/reembolsar`, { method: 'PATCH' });
}
