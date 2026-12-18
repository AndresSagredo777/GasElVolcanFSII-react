import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { API_URLS, solicitar } from './api';

function respuesta(status, texto) {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: vi.fn().mockResolvedValue(texto),
  };
}

describe('API_URLS', () => {
  it('define las URLs locales de los seis servicios', () => {
    expect(API_URLS).toEqual({
      auth: 'http://localhost:9090',
      catalogo: 'http://localhost:9091',
      usuarios: 'http://localhost:9092',
      formulario: 'http://localhost:9093',
      pago: 'http://localhost:9094',
      pedido: 'http://localhost:9095',
    });
  });

  it('usa los valores por defecto cuando las variables están vacías', async () => {
    for (const clave of [
      'VITE_AUTH_API_URL',
      'VITE_CATALOGO_API_URL',
      'VITE_USUARIOS_API_URL',
      'VITE_FORMULARIO_API_URL',
      'VITE_PAGO_API_URL',
      'VITE_PEDIDO_API_URL',
    ]) {
      vi.stubEnv(clave, '');
    }
    vi.resetModules();
    const modulo = await import('./api');
    expect(modulo.API_URLS.auth).toBe('http://localhost:9090');
    expect(modulo.API_URLS.pedido).toBe('http://localhost:9095');
  });
});

describe('solicitar', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    sessionStorage.clear();
  });

  it('envía el token y devuelve el JSON de respuesta', async () => {
    sessionStorage.setItem('token', 'token-prueba');
    const fetchMock = vi.fn().mockResolvedValue(respuesta(200, '{"ok":true}'));
    vi.stubGlobal('fetch', fetchMock);

    const resultado = await solicitar('http://api', '/ruta');

    expect(resultado).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledWith('http://api/ruta', {
      headers: { Authorization: 'Bearer token-prueba' },
    });
  });

  it('agrega cabeceras propias, content-type y body en POST', async () => {
    const fetchMock = vi.fn().mockResolvedValue(respuesta(201, '{"id":1}'));
    vi.stubGlobal('fetch', fetchMock);

    await solicitar('http://api', '/ruta', {
      method: 'POST',
      headers: { 'X-Prueba': 'si' },
      body: '{"nombre":"Gas"}',
    });

    expect(fetchMock).toHaveBeenCalledWith('http://api/ruta', {
      method: 'POST',
      headers: { 'X-Prueba': 'si', 'Content-Type': 'application/json' },
      body: '{"nombre":"Gas"}',
    });
  });

  it('devuelve null cuando no hay contenido', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respuesta(204, '')));

    await expect(solicitar('http://api', '/ruta', { method: 'DELETE' })).resolves.toBeNull();
  });

  it('usa el error del backend y conserva el status', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respuesta(409, '{"error":"Stock insuficiente"}')));

    await expect(solicitar('http://api', '/ruta')).rejects.toMatchObject({
      message: 'Stock insuficiente',
      status: 409,
    });
  });

  it('usa el campo message si no existe error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respuesta(400, '{"message":"Datos inválidos"}')));

    await expect(solicitar('http://api', '/ruta')).rejects.toThrow('Datos inválidos');
  });

  it('interpreta una respuesta de texto plano como error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respuesta(500, 'Texto de error')));

    await expect(solicitar('http://api', '/ruta')).rejects.toThrow('Texto de error');
  });

  it('genera mensajes para 401 y 403 sin cuerpo', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(respuesta(401, '')));
    await expect(solicitar('http://api', '/ruta')).rejects.toMatchObject({
      message: 'Sesión inválida o expirada.',
      status: 401,
    });

    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(respuesta(403, '')));
    await expect(solicitar('http://api', '/ruta')).rejects.toMatchObject({
      message: 'No tienes permisos para realizar esta acción.',
      status: 403,
    });
  });

  it('genera un mensaje genérico para otros status sin cuerpo', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respuesta(500, '')));

    await expect(solicitar('http://api', '/ruta')).rejects.toThrow('Error HTTP 500');
  });
});
