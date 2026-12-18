import { useState } from 'react';
import { formatearPrecio } from '../../utils/precio';

const ESTADOS_SIGUIENTES = {
  RECIBIDO: ['PREPARANDO', 'CANCELADO'],
  PREPARANDO: ['DESPACHADO', 'CANCELADO'],
  DESPACHADO: ['ENTREGADO'],
  ENTREGADO: [],
  CANCELADO: [],
};

function opcionesEstado(orden) {
  return (ESTADOS_SIGUIENTES[orden?.estado] || []).filter(
    (estado) => !(orden?.pagado && estado === 'CANCELADO')
  );
}

function AdminOrdenes({ ordenes = [], onCambiarEstado }) {
  const [ordenSeleccionada, setOrdenSeleccionada] = useState(null);
  const [estadoNuevo, setEstadoNuevo] = useState('');
  const [actualizandoEstado, setActualizandoEstado] = useState(false);
  const [errorEstado, setErrorEstado] = useState('');

  const seleccionarOrden = (orden) => {
    setOrdenSeleccionada(orden);
    setEstadoNuevo(opcionesEstado(orden)[0] || '');
    setErrorEstado('');
  };

  const actualizarEstado = async () => {
    if (!onCambiarEstado || !estadoNuevo) return;
    setActualizandoEstado(true);
    setErrorEstado('');
    try {
      const actualizado = await onCambiarEstado(ordenSeleccionada.id, estadoNuevo);
      setOrdenSeleccionada(actualizado);
      setEstadoNuevo(opcionesEstado(actualizado)[0] || '');
    } catch (err) {
      setErrorEstado(err.message || 'No se pudo actualizar el estado.');
    } finally {
      setActualizandoEstado(false);
    }
  };

  const opciones = ordenSeleccionada ? opcionesEstado(ordenSeleccionada) : [];

  return (
    <section style={{ background: '#fff', padding: '1.5rem', borderRadius: '10px', border: '1px solid #e2e8f0', overflowX: 'auto' }}>
      <h2 style={{ color: 'var(--color-secundario)', marginBottom: '1rem' }}>
        Registro de Boletas y Órdenes ({ordenes.length})
      </h2>

      {ordenes.length === 0 ? (
        <div style={{ backgroundColor: '#f8fafc', padding: '1.5rem', borderRadius: '8px', border: '1px solid #e2e8f0', textAlign: 'center', color: '#64748b' }}>
          <p style={{ margin: 0 }}>Aún no hay boletas u órdenes registradas. Realiza un pedido desde el carrito para visualizarlo aquí.</p>
        </div>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #e2e8f0', color: 'var(--color-secundario)', backgroundColor: '#f8fafc' }}>
              <th style={{ padding: '0.8rem' }}>N° Orden</th>
              <th style={{ padding: '0.8rem' }}>Fecha</th>
              <th style={{ padding: '0.8rem' }}>Cliente</th>
              <th style={{ padding: '0.8rem' }}>Comuna</th>
              <th style={{ padding: '0.8rem' }}>Total</th>
              <th style={{ padding: '0.8rem' }}>Estado</th>
              <th style={{ padding: '0.8rem', textAlign: 'center' }}>Acción</th>
            </tr>
          </thead>
          <tbody>
            {ordenes.map((orden) => (
              <tr key={orden.id} style={{ borderBottom: '1px solid #edf2f7' }}>
                <td style={{ padding: '0.8rem', fontWeight: 'bold', color: 'var(--color-secundario)' }}>{orden.numero || orden.id}</td>
                <td style={{ padding: '0.8rem' }}>{orden.fecha || new Date(orden.creadoEn).toLocaleString('es-CL')}</td>
                <td style={{ padding: '0.8rem' }}>{orden.nombreDestinatario || orden.cliente?.nombre}</td>
                <td style={{ padding: '0.8rem' }}>{orden.cliente?.comuna || orden.direccion || '—'}</td>
                <td style={{ padding: '0.8rem', fontWeight: 'bold' }}>{formatearPrecio(orden.total)}</td>
                <td style={{ padding: '0.8rem' }}>
                  <span className="badge-estado">{orden.estado}</span>
                </td>
                <td style={{ padding: '0.8rem', textAlign: 'center' }}>
                  <button
                    type="button"
                    onClick={() => seleccionarOrden(orden)}
                    style={{ background: '#e2e8f0', border: 'none', padding: '0.4rem 0.8rem', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                  >
                    👁️ Ver Detalle
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {ordenSeleccionada && (
        <div className="modal-pago">
          <div className="contenido-modal" style={{ maxWidth: '560px' }}>
            <div className="cabecera-modal">
              <h2>Detalle de Pedido {ordenSeleccionada.numero || ordenSeleccionada.id}</h2>
              <button type="button" className="btn-eliminar" onClick={() => setOrdenSeleccionada(null)}>✕</button>
            </div>

            <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '1rem', fontSize: '0.9rem' }}>
              <p style={{ margin: '0.25rem 0' }}><strong>Fecha:</strong> {ordenSeleccionada.fecha || new Date(ordenSeleccionada.creadoEn).toLocaleString('es-CL')}</p>
              <p style={{ margin: '0.25rem 0' }}><strong>Cliente:</strong> {ordenSeleccionada.nombreDestinatario || ordenSeleccionada.cliente?.nombre}</p>
              <p style={{ margin: '0.25rem 0' }}><strong>Dirección:</strong> {ordenSeleccionada.direccion || [ordenSeleccionada.cliente?.direccion, ordenSeleccionada.cliente?.comuna].filter(Boolean).join(', ')}</p>
              <p style={{ margin: '0.25rem 0' }}><strong>Teléfono:</strong> {ordenSeleccionada.telefono || ordenSeleccionada.cliente?.telefono}</p>
              <p style={{ margin: '0.25rem 0' }}><strong>Pago:</strong> {ordenSeleccionada.pagado ? 'Pagado' : 'Pendiente'}</p>
              {ordenSeleccionada.referenciaPago && (
                <p style={{ margin: '0.25rem 0' }}><strong>Referencia de pago:</strong> {ordenSeleccionada.referenciaPago}</p>
              )}
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem', marginBottom: '1rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                  <th style={{ padding: '0.5rem' }}>Producto</th>
                  <th style={{ padding: '0.5rem' }}>Cant.</th>
                  <th style={{ padding: '0.5rem' }}>Precio Unit.</th>
                  <th style={{ padding: '0.5rem' }}>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {(ordenSeleccionada.productos || ordenSeleccionada.items || []).map((item, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #edf2f7' }}>
                    <td style={{ padding: '0.5rem' }}>{item.nombre || item.nombreProducto}</td>
                    <td style={{ padding: '0.5rem' }}>{item.cantidad}</td>
                    <td style={{ padding: '0.5rem' }}>{formatearPrecio(item.precioUnitario ?? item.precio)}</td>
                    <td style={{ padding: '0.5rem', fontWeight: 'bold' }}>{formatearPrecio(item.subtotal ?? (item.precioUnitario ?? item.precio) * item.cantidad)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '2px solid #e2e8f0', paddingTop: '0.8rem' }}>
              <strong>Total de productos:</strong>
              <span style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--color-primario)' }}>
                {formatearPrecio(ordenSeleccionada.total)}
              </span>
            </div>

            {onCambiarEstado && (
              <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' }}>
                {opciones.length === 0 ? (
                  <p style={{ margin: 0, color: '#64748b' }}>No hay cambios de estado disponibles.</p>
                ) : (
                  <>
                    <label htmlFor="estado-pedido" style={{ display: 'block', fontWeight: 'bold', marginBottom: '0.4rem' }}>
                      Cambiar estado
                    </label>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <select
                        id="estado-pedido"
                        value={estadoNuevo}
                        onChange={(e) => setEstadoNuevo(e.target.value)}
                        style={{ flex: 1, minWidth: '160px', padding: '0.6rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                      >
                        {opciones.map((estado) => (
                          <option key={estado} value={estado}>{estado}</option>
                        ))}
                      </select>
                      <button
                        type="button"
                        className="boton"
                        disabled={actualizandoEstado || !estadoNuevo}
                        onClick={actualizarEstado}
                      >
                        {actualizandoEstado ? 'Actualizando...' : 'Actualizar estado'}
                      </button>
                    </div>
                  </>
                )}
                {errorEstado && <p role="alert" style={{ color: '#b91c1c' }}>{errorEstado}</p>}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default AdminOrdenes;
