import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('./api', () => ({
  API_URLS: { pedido: 'http://pedido' },
  solicitar: vi.fn(),
}));

import { solicitar } from './api';
import {
  actualizarEstadoPedidoAPI,
  buscarPedidoAPI,
  crearPedidoAPI,
  listarMisPedidosAPI,
  listarTodosPedidosAPI,
} from './pedidoApi';

describe('pedidoApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('crea un pedido', async () => {
    const pedido = { nombreDestinatario: 'Ana', productos: [] };
    await crearPedidoAPI(pedido);
    expect(solicitar).toHaveBeenCalledWith('http://pedido', '/api/pedidos', {
      method: 'POST',
      body: JSON.stringify(pedido),
    });
  });

  it('lista pedidos del cliente y todos los pedidos', async () => {
    await listarMisPedidosAPI();
    expect(solicitar).toHaveBeenCalledWith('http://pedido', '/api/pedidos/mis-pedidos');

    await listarTodosPedidosAPI();
    expect(solicitar).toHaveBeenCalledWith('http://pedido', '/api/pedidos');
  });

  it('busca un pedido por id', async () => {
    await buscarPedidoAPI(15);
    expect(solicitar).toHaveBeenCalledWith('http://pedido', '/api/pedidos/15');
  });

  it('actualiza el estado de un pedido', async () => {
    await actualizarEstadoPedidoAPI(15, 'PREPARANDO');
    expect(solicitar).toHaveBeenCalledWith('http://pedido', '/api/pedidos/15/estado', {
      method: 'PATCH',
      body: JSON.stringify({ estado: 'PREPARANDO' }),
    });
  });
});
