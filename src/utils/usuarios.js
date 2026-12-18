function mismoEmail(a, b) {
  return a.toLowerCase() === b.toLowerCase();
}

export const usuariosDemo = [
  {
    nombre: 'Administrador Volcan',
    email: 'admin@gaselvolcan.cl',
    telefono: '911111111',
    direccion: 'Central Puente Alto 100',
    password: 'admin123',
    rol: 'admin',
  },
  {
    nombre: 'Vendedor Turno',
    email: 'vendedor@gaselvolcan.cl',
    telefono: '922222222',
    direccion: 'Sucursal Puente Alto 200',
    password: 'vendedor123',
    rol: 'vendedor',
  },
];

export function crearUsuario(formulario) {
  return {
    nombre: formulario.nombre,
    email: formulario.email,
    telefono: formulario.telefono,
    direccion: formulario.direccion,
    password: formulario.password,
  };
}

export function registrarNuevoUsuario(usuarios, nuevoUsuario) {
  const existe = usuarios.some((u) => mismoEmail(u.email, nuevoUsuario.email));

  if (existe) {
    return { exito: false, mensaje: "El correo ya se encuentra registrado.", usuarios };
  }
  return { exito: true, mensaje: "", usuarios: [...usuarios, nuevoUsuario] };
}

export function buscarUsuario(usuarios, email, password) {
  return usuarios.find((u) => mismoEmail(u.email, email) && u.password === password);
}

export function obtenerPrimerNombre(usuario) {
  return usuario.nombre.split(" ")[0];
}

export function normalizarRol(rol) {
  const valor = String(rol || '').trim().toLowerCase();
  if (valor === 'admin' || valor === 'administrador') return 'admin';
  if (valor === 'vendedor') return 'vendedor';
  return 'cliente';
}

export function rolBackend(rol) {
  const normalizado = normalizarRol(rol);
  if (normalizado === 'admin') return 'ADMIN';
  if (normalizado === 'vendedor') return 'VENDEDOR';
  return 'USER';
}

export function normalizarUsuario(usuario) {
  if (!usuario) return usuario;
  const email = usuario.email || usuario.correo || '';
  return {
    ...usuario,
    email,
    correo: usuario.correo || email,
    rol: normalizarRol(usuario.rol),
  };
}

export function obtenerRolUsuario(usuario) {
  return normalizarRol(usuario?.rol);
}