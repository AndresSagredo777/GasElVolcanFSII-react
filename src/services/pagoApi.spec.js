import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('./api', () => ({
  API_URLS: { pago: 'http://pago' },
  solicitar: vi.fn(),
}));

import { solicitar } from './api';
import {
  buscarPagoPorPedidoAPI,
  confirmarPagoAPI,
  crearPagoAPI,
  listarMisPagosAPI,
  listarTodosPagosAPI,
  reembolsarPagoAPI,
} from './pagoApi';

describe('pagoApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('registra un pago con pedido y método', async () => {
    await crearPagoAPI(15, 'EFECTIVO');
    expect(solicitar).toHaveBeenCalledWith('http://pago', '/api/pagos', {
      method: 'POST',
      body: JSON.stringify({ pedidoId: 15, metodoPago: 'EFECTIVO' }),
    });
  });

  it('lista los pagos del cliente y todos los pagos', async () => {
    await listarMisPagosAPI();
    expect(solicitar).toHaveBeenCalledWith('http://pago', '/api/pagos/mis-pagos');

    await listarTodosPagosAPI();
    expect(solicitar).toHaveBeenCalledWith('http://pago', '/api/pagos');
  });

  it('busca el pago de un pedido', async () => {
    await buscarPagoPorPedidoAPI(15);
    expect(solicitar).toHaveBeenCalledWith('http://pago', '/api/pagos/pedido/15');
  });

  it('confirma y reembolsa pagos', async () => {
    await confirmarPagoAPI(8);
    expect(solicitar).toHaveBeenCalledWith('http://pago', '/api/pagos/8/confirmar', {
      method: 'PATCH',
    });

    await reembolsarPagoAPI(8);
    expect(solicitar).toHaveBeenCalledWith('http://pago', '/api/pagos/8/reembolsar', {
      method: 'PATCH',
    });
  });
});
