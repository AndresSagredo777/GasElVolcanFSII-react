import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('./api', () => ({
  API_URLS: { usuarios: 'http://usuarios' },
  solicitar: vi.fn(),
}));

import { solicitar } from './api';
import {
  actualizarPerfilAPI,
  actualizarRolUsuarioAPI,
  actualizarUsuarioAPI,
  crearUsuarioAPI,
  eliminarUsuarioAPI,
  listarUsuariosAPI,
  obtenerPerfilAPI,
} from './usuariosApi';

describe('usuariosApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lista usuarios normalizando correo y rol', async () => {
    solicitar.mockResolvedValue([
      { id: 1, correo: 'admin@correo.cl', rol: 'ADMIN', nombre: 'Admin' },
      { id: 2, correo: 'vend@correo.cl', rol: 'VENDEDOR', nombre: 'Vendedor' },
      { id: 3, correo: 'cli@correo.cl', rol: 'USER', nombre: 'Cliente' },
    ]);

    const usuarios = await listarUsuariosAPI();

    expect(usuarios[0]).toMatchObject({ email: 'admin@correo.cl', rol: 'admin' });
    expect(usuarios[1]).toMatchObject({ email: 'vend@correo.cl', rol: 'vendedor' });
    expect(usuarios[2]).toMatchObject({ email: 'cli@correo.cl', rol: 'cliente' });
    expect(solicitar).toHaveBeenCalledWith('http://usuarios', '/api/usuarios');
  });

  it('devuelve una lista vacía si el backend no entrega usuarios', async () => {
    solicitar.mockResolvedValue(null);
    await expect(listarUsuariosAPI()).resolves.toEqual([]);
  });

  it('obtiene el perfil normalizado', async () => {
    solicitar.mockResolvedValue({ correo: 'ana@correo.cl', rol: 'USER', nombre: 'Ana' });
    const perfil = await obtenerPerfilAPI();
    expect(perfil).toMatchObject({ email: 'ana@correo.cl', rol: 'cliente' });
    expect(solicitar).toHaveBeenCalledWith('http://usuarios', '/api/usuarios/perfil');
  });

  it('actualiza el perfil enviando campos opcionales vacíos como null', async () => {
    solicitar.mockResolvedValue({ correo: 'ana@correo.cl', rol: 'USER', nombre: 'Ana' });
    await actualizarPerfilAPI({ nombre: 'Ana', telefono: '', direccion: 'Calle 1' });
    expect(solicitar).toHaveBeenCalledWith('http://usuarios', '/api/usuarios/perfil', {
      method: 'PUT',
      body: JSON.stringify({ nombre: 'Ana', telefono: null, direccion: 'Calle 1' }),
    });
  });

  it('crea un usuario con rol convertido al formato del backend', async () => {
    solicitar.mockResolvedValue({ id: 4, correo: 'vend@correo.cl', rol: 'VENDEDOR', nombre: 'Vendedor' });
    await crearUsuarioAPI({
      nombre: 'Vendedor',
      email: 'vend@correo.cl',
      telefono: '',
      direccion: '',
      password: 'Vendedor1234',
      rol: 'vendedor',
    });
    expect(solicitar).toHaveBeenCalledWith('http://usuarios', '/api/usuarios', {
      method: 'POST',
      body: JSON.stringify({
        nombre: 'Vendedor',
        correo: 'vend@correo.cl',
        telefono: null,
        direccion: null,
        password: 'Vendedor1234',
        rol: 'VENDEDOR',
      }),
    });
  });

  it('envía null cuando teléfono y dirección están vacíos al actualizar', async () => {
    solicitar.mockResolvedValue({ correo: 'ana@correo.cl', rol: 'USER', nombre: 'Ana' });
    await actualizarPerfilAPI({ nombre: 'Ana', telefono: '', direccion: '' });
    expect(solicitar).toHaveBeenCalledWith('http://usuarios', '/api/usuarios/perfil', {
      method: 'PUT',
      body: JSON.stringify({ nombre: 'Ana', telefono: null, direccion: null }),
    });

    await actualizarUsuarioAPI(4, { nombre: 'Ana', telefono: '', direccion: '' });
    expect(solicitar).toHaveBeenCalledWith('http://usuarios', '/api/usuarios/4', {
      method: 'PUT',
      body: JSON.stringify({ nombre: 'Ana', telefono: null, direccion: null }),
    });
  });

  it('actualiza datos, rol y elimina usuarios', async () => {
    solicitar.mockResolvedValue({ id: 4, correo: 'vend@correo.cl', rol: 'ADMIN', nombre: 'Vendedor' });
    await actualizarUsuarioAPI(4, { nombre: 'Vendedor', telefono: '912345678', direccion: 'Calle 1' });
    expect(solicitar).toHaveBeenCalledWith('http://usuarios', '/api/usuarios/4', {
      method: 'PUT',
      body: JSON.stringify({ nombre: 'Vendedor', telefono: '912345678', direccion: 'Calle 1' }),
    });

    await actualizarRolUsuarioAPI(4, 'admin');
    expect(solicitar).toHaveBeenCalledWith('http://usuarios', '/api/usuarios/4/rol', {
      method: 'PATCH',
      body: JSON.stringify({ rol: 'ADMIN' }),
    });

    await eliminarUsuarioAPI(4);
    expect(solicitar).toHaveBeenCalledWith('http://usuarios', '/api/usuarios/4', {
      method: 'DELETE',
    });
  });
});
