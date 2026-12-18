import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('./api', () => ({
  API_URLS: { catalogo: 'http://catalogo' },
  solicitar: vi.fn(),
}));

import { solicitar } from './api';
import {
  ajustarStockProductoAPI,
  eliminarProductoAPI,
  guardarProductoAPI,
  listarProductosAPI,
} from './catalogoApi';

describe('catalogoApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lista productos sin filtros', async () => {
    await listarProductosAPI();
    expect(solicitar).toHaveBeenCalledWith('http://catalogo', '/api/productos');
  });

  it('agrega los filtros de categoría y oferta a la URL', async () => {
    await listarProductosAPI({ categoria: 'Cilindros de Gas', oferta: false });
    expect(solicitar).toHaveBeenCalledWith(
      'http://catalogo',
      '/api/productos?categoria=Cilindros+de+Gas&oferta=false'
    );
  });

  it('agrega solo el filtro de oferta verdadero', async () => {
    await listarProductosAPI({ oferta: true });
    expect(solicitar).toHaveBeenCalledWith('http://catalogo', '/api/productos?oferta=true');
  });

  it('crea un producto cuando no recibe id', async () => {
    await guardarProductoAPI({ nombre: 'Cilindro' });
    expect(solicitar).toHaveBeenCalledWith('http://catalogo', '/api/productos', {
      method: 'POST',
      body: JSON.stringify({ nombre: 'Cilindro' }),
    });
  });

  it('actualiza un producto cuando recibe id', async () => {
    await guardarProductoAPI({ nombre: 'Cilindro' }, 7);
    expect(solicitar).toHaveBeenCalledWith('http://catalogo', '/api/productos/7', {
      method: 'PUT',
      body: JSON.stringify({ nombre: 'Cilindro' }),
    });
  });

  it('ajusta el stock y elimina productos', async () => {
    await ajustarStockProductoAPI(7, -3);
    expect(solicitar).toHaveBeenCalledWith('http://catalogo', '/api/productos/7/stock', {
      method: 'PATCH',
      body: JSON.stringify({ delta: -3 }),
    });

    await eliminarProductoAPI(7);
    expect(solicitar).toHaveBeenCalledWith('http://catalogo', '/api/productos/7', {
      method: 'DELETE',
    });
  });
});
