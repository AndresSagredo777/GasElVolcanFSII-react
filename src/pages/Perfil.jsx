import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatearPrecio } from '../utils/precio';
import { obtenerRolUsuario } from '../utils/usuarios';

function Perfil({
  usuarioActual = null,
  ordenes = [],
  errorPedidos = '',
  cerrarSesion,
  actualizarPerfil,
}) {
  const [form, setForm] = useState({
    nombre: usuarioActual?.nombre || '',
    telefono: usuarioActual?.telefono || '',
    direccion: usuarioActual?.direccion || '',
  });
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [errorPerfil, setErrorPerfil] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMensaje('');
    setErrorPerfil('');
  };

  if (!usuarioActual) {
    return (
      <main className="contenedor-principal text-center py-5">
        <h2>Acceso restringido</h2>
        <p>Debes iniciar sesión para ver tu perfil.</p>
        <Link to="/login" className="boton mt-3">
          Ir a Iniciar Sesión
        </Link>
      </main>
    );
  }

  const rol = obtenerRolUsuario(usuarioActual);
  const etiquetasRol = {
    admin: 'Administrador',
    vendedor: 'Vendedor',
    cliente: 'Cliente',
  };

  const misOrdenes = ordenes;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!actualizarPerfil) return;
    setGuardando(true);
    setMensaje('');
    setErrorPerfil('');
    const resultado = await actualizarPerfil({
      nombre: form.nombre.trim(),
      telefono: form.telefono.trim(),
      direccion: form.direccion.trim(),
    });
    setGuardando(false);
    if (resultado?.exito) {
      setMensaje('Perfil actualizado correctamente.');
    } else {
      setErrorPerfil(resultado?.mensaje || 'No se pudo actualizar el perfil.');
    }
  };

  return (
    <main className="contenedor-principal">
      <div className="tarjeta-login" style={{ maxWidth: '680px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <h1 style={{ color: 'var(--color-secundario)', margin: 0, fontSize: '1.6rem' }}>
            Mi Perfil
          </h1>
          <span className="badge-estado">
            Rol: {etiquetasRol[rol] || 'Cliente'}
          </span>
        </div>

        <div style={{ background: '#f8fafc', padding: '1.2rem', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '1.5rem' }}>
          <p style={{ margin: '0.35rem 0' }}><strong>Nombre:</strong> {usuarioActual.nombre}</p>
          <p style={{ margin: '0.35rem 0' }}><strong>Correo:</strong> {usuarioActual.email}</p>
          <p style={{ margin: '0.35rem 0' }}><strong>Teléfono:</strong> {usuarioActual.telefono || 'Sin registrar'}</p>
          <p style={{ margin: '0.35rem 0' }}><strong>Dirección:</strong> {usuarioActual.direccion || 'Sin registrar'}</p>
        </div>

        {actualizarPerfil && (
          <form onSubmit={handleSubmit} className="form-login" style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.1rem', color: 'var(--color-secundario)', marginBottom: '0.8rem' }}>
              Actualizar datos
            </h2>
            <div className="grupo-campo">
              <label>Nombre completo</label>
              <input
                type="text"
                name="nombre"
                required
                value={form.nombre}
                onChange={handleChange}
                placeholder="Juan Pérez"
              />
            </div>
            <div className="grupo-campo">
              <label>Teléfono</label>
              <input
                type="tel"
                name="telefono"
                value={form.telefono}
                onChange={handleChange}
                placeholder="912345678"
              />
            </div>
            <div className="grupo-campo">
              <label>Dirección</label>
              <input
                type="text"
                name="direccion"
                value={form.direccion}
                onChange={handleChange}
                placeholder="Av. Principal 123"
              />
            </div>
            {errorPerfil && <p role="alert" className="alerta-error">{errorPerfil}</p>}
            {mensaje && (
              <div className="alerta-error" style={{ backgroundColor: '#c6f6d5', color: '#22543d', borderLeftColor: '#38a169' }}>
                {mensaje}
              </div>
            )}
            <button type="submit" className="boton" disabled={guardando}>
              {guardando ? 'Guardando...' : 'Guardar datos'}
            </button>
          </form>
        )}

        <h2 style={{ fontSize: '1.2rem', color: 'var(--color-secundario)', marginBottom: '0.8rem' }}>
          Historial de Pedidos ({misOrdenes.length})
        </h2>

        {errorPedidos && <p role="alert" className="alerta-error">{errorPedidos}</p>}

        {misOrdenes.length === 0 ? (
          <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>
            Aún no registras pedidos asociados a tu cuenta.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
            {misOrdenes.map((orden) => (
              <div
                key={orden.id}
                style={{
                  padding: '0.9rem',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <strong>Pedido #{orden.id}</strong>
                  <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                    {new Date(orden.creadoEn).toLocaleString('es-CL')} · {orden.productos?.length || 0} producto(s) · {orden.estado}
                  </div>
                </div>
                <strong style={{ color: 'var(--color-primario)' }}>
                  {formatearPrecio(orden.total)}
                </strong>
              </div>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          {(rol === 'admin' || rol === 'vendedor') && (
            <Link to="/admin" className="boton">
              Ir al Panel de Gestión
            </Link>
          )}
          <button
            type="button"
            className="btn-cancelar"
            onClick={() => cerrarSesion?.()}
          >
            Cerrar Sesión
          </button>
        </div>
      </div>
    </main>
  );
}

export default Perfil;
