import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('./api', () => ({
  API_URLS: { auth: 'http://auth' },
  solicitar: vi.fn(),
}));

import { solicitar } from './api';
import {
  iniciarSesionAPI,
  registrarUsuarioAPI,
  validarTokenAPI,
} from './authApi';

describe('authApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    solicitar.mockResolvedValue({ token: 'token' });
  });

  it('envía las credenciales al login', async () => {
    const resultado = await iniciarSesionAPI('ana@correo.cl', 'Clave1234');

    expect(resultado).toEqual({ token: 'token' });
    expect(solicitar).toHaveBeenCalledWith('http://auth', '/auth/login', {
      method: 'POST',
      body: JSON.stringify({ correo: 'ana@correo.cl', password: 'Clave1234' }),
    });
  });

  it('mapea los datos del registro al contrato del backend', async () => {
    await registrarUsuarioAPI({
      nombre: 'Ana Soto',
      email: 'ana@correo.cl',
      telefono: '912345678',
      direccion: 'Calle 1',
      password: 'Clave1234',
    });

    expect(solicitar).toHaveBeenCalledWith('http://auth', '/auth/registro', {
      method: 'POST',
      body: JSON.stringify({
        nombre: 'Ana Soto',
        correo: 'ana@correo.cl',
        telefono: '912345678',
        direccion: 'Calle 1',
        password: 'Clave1234',
      }),
    });
  });

  it('envía el token a la validación de sesión', async () => {
    await validarTokenAPI();

    expect(solicitar).toHaveBeenCalledWith('http://auth', '/auth/validar', { method: 'POST' });
  });
});
