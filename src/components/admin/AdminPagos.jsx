import { useEffect, useState } from 'react';
import {
  confirmarPagoAPI,
  listarTodosPagosAPI,
  reembolsarPagoAPI,
} from '../../services/pagoApi';
import { formatearPrecio } from '../../utils/precio';
import { obtenerRolUsuario } from '../../utils/usuarios';

function AdminPagos({ usuarioActual = null, onPagoActualizado }) {
  const [pagos, setPagos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [actualizandoId, setActualizandoId] = useState(null);
  const rol = obtenerRolUsuario(usuarioActual);
  const esAdmin = rol === 'admin';

  useEffect(() => {
    let activo = true;
    listarTodosPagosAPI()
      .then((datos) => {
        if (activo) {
          setPagos(datos || []);
          setError('');
        }
      })
      .catch((err) => {
        if (activo) setError(err.message);
      })
      .finally(() => {
        if (activo) setCargando(false);
      });
    return () => { activo = false; };
  }, []);

  const recargar = async () => {
    try {
      setPagos((await listarTodosPagosAPI()) || []);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  };

  const confirmar = async (pago) => {
    setActualizandoId(pago.id);
    setError('');
    try {
      const actualizado = await confirmarPagoAPI(pago.id);
      setPagos((actuales) => actuales.map((item) => (item.id === actualizado.id ? actualizado : item)));
      Promise.resolve(onPagoActualizado?.()).catch(() => {});
    } catch (err) {
      setError(err.message);
    } finally {
      setActualizandoId(null);
    }
  };

  const reembolsar = async (pago) => {
    if (!window.confirm('¿Confirmas el reembolso de este pago?')) return;
    setActualizandoId(pago.id);
    setError('');
    try {
      const actualizado = await reembolsarPagoAPI(pago.id);
      setPagos((actuales) => actuales.map((item) => (item.id === actualizado.id ? actualizado : item)));
      Promise.resolve(onPagoActualizado?.()).catch(() => {});
    } catch (err) {
      setError(err.message);
    } finally {
      setActualizandoId(null);
    }
  };

  return (
    <section style={{ background: '#fff', padding: '1.5rem', borderRadius: '10px', border: '1px solid #e2e8f0', overflowX: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        <h2 style={{ color: 'var(--color-secundario)', margin: 0 }}>
          Pagos Registrados ({pagos.length})
        </h2>
        <button type="button" className="btn-cancelar" onClick={recargar}>
          Recargar
        </button>
      </div>

      {error && <p role="alert" className="alerta-error">{error}</p>}
      {cargando && <p>Cargando pagos...</p>}

      {!cargando && pagos.length === 0 && (
        <div style={{ backgroundColor: '#f8fafc', padding: '1.5rem', borderRadius: '8px', border: '1px solid #e2e8f0', color: '#64748b', textAlign: 'center' }}>
          Aún no hay pagos registrados.
        </div>
      )}

      {!cargando && pagos.length > 0 && (
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #e2e8f0', color: 'var(--color-secundario)', backgroundColor: '#f8fafc' }}>
              <th style={{ padding: '0.8rem' }}>N° Pago</th>
              <th style={{ padding: '0.8rem' }}>Pedido</th>
              <th style={{ padding: '0.8rem' }}>Cliente</th>
              <th style={{ padding: '0.8rem' }}>Monto</th>
              <th style={{ padding: '0.8rem' }}>Método</th>
              <th style={{ padding: '0.8rem' }}>Estado</th>
              <th style={{ padding: '0.8rem' }}>Referencia</th>
              <th style={{ padding: '0.8rem' }}>Fecha</th>
              <th style={{ padding: '0.8rem', textAlign: 'center' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {pagos.map((pago) => (
              <tr key={pago.id} style={{ borderBottom: '1px solid #edf2f7' }}>
                <td style={{ padding: '0.8rem', fontWeight: 'bold', color: 'var(--color-secundario)' }}>#{pago.id}</td>
                <td style={{ padding: '0.8rem' }}>#{pago.pedidoId}</td>
                <td style={{ padding: '0.8rem' }}>{pago.correoCliente}</td>
                <td style={{ padding: '0.8rem', fontWeight: 'bold' }}>{formatearPrecio(pago.monto)}</td>
                <td style={{ padding: '0.8rem' }}>{pago.metodoPago}</td>
                <td style={{ padding: '0.8rem' }}><span className="badge-estado">{pago.estado}</span></td>
                <td style={{ padding: '0.8rem', fontSize: '0.8rem' }}>{pago.referencia}</td>
                <td style={{ padding: '0.8rem' }}>{new Date(pago.creadoEn).toLocaleString('es-CL')}</td>
                <td style={{ padding: '0.8rem', textAlign: 'center', whiteSpace: 'nowrap' }}>
                  {pago.estado === 'PENDIENTE' && (
                    <button
                      type="button"
                      className="boton"
                      style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem', marginRight: '0.4rem' }}
                      disabled={actualizandoId === pago.id}
                      onClick={() => confirmar(pago)}
                    >
                      Confirmar
                    </button>
                  )}
                  {pago.estado === 'APROBADO' && esAdmin && (
                    <button
                      type="button"
                      className="btn-cancelar"
                      disabled={actualizandoId === pago.id}
                      onClick={() => reembolsar(pago)}
                    >
                      Reembolsar
                    </button>
                  )}
                  {pago.estado === 'REEMBOLSADO' && '—'}
                  {pago.estado === 'APROBADO' && !esAdmin && '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

export default AdminPagos;
