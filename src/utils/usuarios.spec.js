import {
  buscarUsuario,
  crearUsuario,
  normalizarRol,
  normalizarUsuario,
  obtenerPrimerNombre,
  obtenerRolUsuario,
  registrarNuevoUsuario,
  rolBackend,
} from './usuarios';

const ana = { nombre: 'Ana Soto', email: 'ana@correo.cl', password: '123456' };

describe('registrarNuevoUsuario', () => {
  it('agrega un usuario nuevo a la lista', () => {
    const resultado = registrarNuevoUsuario([], ana);
    expect(resultado.exito).toBe(true);
    expect(resultado.usuarios).toEqual([ana]);
  });

  it('rechaza un correo repetido sin distinguir mayúsculas', () => {
    const repetido = { ...ana, email: 'ANA@correo.cl' };
    const resultado = registrarNuevoUsuario([ana], repetido);
    expect(resultado.exito).toBe(false);
    expect(resultado.usuarios).toEqual([ana]);
  });
});

describe('buscarUsuario', () => {
  it('encuentra con correo y contraseña correctos', () => {
    expect(buscarUsuario([ana], 'ana@correo.cl', '123456')).toEqual(ana);
  });

  it('devuelve undefined con contraseña incorrecta', () => {
    expect(buscarUsuario([ana], 'ana@correo.cl', 'otra')).toBeUndefined();
  });
});

describe('crearUsuario', () => {
  it('no incluye confirmarPassword', () => {
    const usuario = crearUsuario({ ...ana, telefono: '', direccion: '', confirmarPassword: '123456' });
    expect(usuario).not.toHaveProperty('confirmarPassword');
  });
});

describe('obtenerPrimerNombre', () => {
  it('devuelve solo el primer nombre', () => {
    expect(obtenerPrimerNombre(ana)).toBe('Ana');
  });
});

describe('normalizarRol y rolBackend', () => {
  it('normaliza los roles del backend y del frontend', () => {
    expect(normalizarRol('ADMIN')).toBe('admin');
    expect(normalizarRol('administrador')).toBe('admin');
    expect(normalizarRol('VENDEDOR')).toBe('vendedor');
    expect(normalizarRol('USER')).toBe('cliente');
    expect(normalizarRol(undefined)).toBe('cliente');
  });

  it('convierte el rol del frontend al formato del backend', () => {
    expect(rolBackend('admin')).toBe('ADMIN');
    expect(rolBackend('vendedor')).toBe('VENDEDOR');
    expect(rolBackend('cliente')).toBe('USER');
    expect(rolBackend('desconocido')).toBe('USER');
  });

  it('normaliza un usuario con correo y rol del backend', () => {
    const usuario = normalizarUsuario({ correo: 'ana@correo.cl', rol: 'USER', nombre: 'Ana' });
    expect(usuario).toMatchObject({
      email: 'ana@correo.cl',
      correo: 'ana@correo.cl',
      rol: 'cliente',
    });
    expect(normalizarUsuario(null)).toBeNull();
  });

  it('obtiene el rol normalizado de un usuario', () => {
    expect(obtenerRolUsuario({ rol: 'ADMIN' })).toBe('admin');
    expect(obtenerRolUsuario(null)).toBe('cliente');
  });
});