import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('./api', () => ({
  API_URLS: { formulario: 'http://formulario' },
  solicitar: vi.fn(),
}));

import { solicitar } from './api';
import {
  eliminarMensajeAPI,
  enviarMensajeAPI,
  listarMensajesAPI,
  marcarMensajeLeidoAPI,
} from './formularioApi';

describe('formularioApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('envía un mensaje de contacto con asunto opcional', async () => {
    await enviarMensajeAPI({
      nombre: 'Ana',
      email: 'ana@correo.cl',
      asunto: '',
      mensaje: 'Hola',
    });
    expect(solicitar).toHaveBeenCalledWith('http://formulario', '/api/formularios', {
      method: 'POST',
      body: JSON.stringify({
        nombre: 'Ana',
        email: 'ana@correo.cl',
        asunto: null,
        mensaje: 'Hola',
      }),
    });
  });

  it('lista, marca como leído y elimina mensajes', async () => {
    await listarMensajesAPI();
    expect(solicitar).toHaveBeenCalledWith('http://formulario', '/api/formularios');

    await marcarMensajeLeidoAPI(4);
    expect(solicitar).toHaveBeenCalledWith('http://formulario', '/api/formularios/4/leido', {
      method: 'PATCH',
    });

    await eliminarMensajeAPI(4);
    expect(solicitar).toHaveBeenCalledWith('http://formulario', '/api/formularios/4', {
      method: 'DELETE',
    });
  });
});
