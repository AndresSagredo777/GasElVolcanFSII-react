import { Link, useLocation, useNavigate } from 'react-router-dom';

function PagoError() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const pedido = state?.pedido;
  const mensaje = state?.mensaje;

  return (
    <main className="contenedor-principal">
      <div className="tarjeta-login" style={{ maxWidth: '600px', textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', color: '#e53e3e', marginBottom: '0.5rem' }}>❌</div>
        <h1 style={{ color: '#e53e3e' }}>No se pudo realizar el pago</h1>
        <p style={{ color: '#4a5568', margin: '1rem 0 1.5rem 0' }}>
          {mensaje || 'Ocurrió un problema durante el procesamiento de tu transacción o la conexión falló.'}
        </p>

        {pedido && (
          <p style={{ color: '#4a5568', marginBottom: '1.5rem' }}>
            El pedido #{pedido.id} quedó registrado. Puedes revisarlo en tu perfil o contactar a soporte para coordinar el pago.
          </p>
        )}

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          {pedido ? (
            <button className="boton" onClick={() => navigate('/perfil')}>
              Ver mi perfil
            </button>
          ) : (
            <button className="boton" onClick={() => navigate('/carrito')}>
              Volver a intentar el pago
            </button>
          )}
          <Link to="/" className="btn-cancelar" style={{ textDecoration: 'none', display: 'inline-block' }}>
            Ir al Inicio
          </Link>
        </div>
      </div>
    </main>
  );
}

export default PagoError;
