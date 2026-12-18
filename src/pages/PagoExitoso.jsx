import { Link, useLocation } from 'react-router-dom';

function PagoExitoso() {
  const { state } = useLocation();
  const pedido = state?.pedido;
  const pago = state?.pago;
  const pagoAprobado = pago?.estado === 'APROBADO';
  const pagoPendiente = pago?.estado === 'PENDIENTE';
  const titulo = pagoAprobado
    ? 'Pedido y pago registrados'
    : pagoPendiente
      ? 'Pedido registrado, pago pendiente'
      : 'Pedido registrado';
  const descripcion = pagoAprobado
    ? 'El pedido quedó guardado y el pago fue aprobado.'
    : pagoPendiente
      ? 'El pedido quedó guardado. El pago en efectivo queda pendiente de confirmación por la tienda.'
      : pedido
        ? 'El pedido quedó guardado. No se registró información de pago.'
        : 'No hay un pedido reciente para mostrar.';

  return (
    <main className="contenedor-principal">
      <div className="tarjeta-login" style={{ maxWidth: '650px', textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>✅</div>
        {pedido && (
          <span className="badge-estado" style={{ backgroundColor: '#c6f6d5', color: '#22543d' }}>
            Pedido #{pedido.id} · {pedido.estado}
          </span>
        )}
        <h1 style={{ color: 'var(--color-secundario)', marginTop: '0.5rem' }}>{titulo}</h1>
        <p style={{ color: '#4a5568', marginBottom: '1.5rem' }}>{descripcion}</p>

        {pedido && (
          <div style={{ textAlign: 'left', background: '#f8fafc', padding: '1rem', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1rem', color: 'var(--color-secundario)', marginBottom: '0.5rem' }}>Detalle de entrega:</h3>
            <p style={{ fontSize: '0.9rem', margin: '0.2rem 0' }}><strong>Cliente:</strong> {pedido.nombreDestinatario}</p>
            <p style={{ fontSize: '0.9rem', margin: '0.2rem 0' }}><strong>Dirección:</strong> {pedido.direccion}</p>
            <p style={{ fontSize: '0.9rem', margin: '0.2rem 0' }}><strong>Teléfono:</strong> {pedido.telefono}</p>
            <p style={{ fontSize: '0.9rem', margin: '0.2rem 0' }}><strong>Total de productos:</strong> {'$' + Number(pedido.total).toLocaleString('es-CL')}</p>
            {pago && (
              <>
                <p style={{ fontSize: '0.9rem', margin: '0.2rem 0' }}><strong>Método de pago:</strong> {pago.metodoPago}</p>
                <p style={{ fontSize: '0.9rem', margin: '0.2rem 0' }}><strong>Estado del pago:</strong> {pago.estado}</p>
                <p style={{ fontSize: '0.9rem', margin: '0.2rem 0' }}><strong>Referencia:</strong> {pago.referencia}</p>
              </>
            )}
          </div>
        )}

        <Link to="/" className="boton" style={{ width: '100%' }}>Volver a la Tienda</Link>
      </div>
    </main>
  );
}

export default PagoExitoso;
