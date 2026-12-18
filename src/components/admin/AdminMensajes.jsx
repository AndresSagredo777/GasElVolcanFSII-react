import { useEffect, useState } from 'react';
import {
  eliminarMensajeAPI,
  listarMensajesAPI,
  marcarMensajeLeidoAPI,
} from '../../services/formularioApi';
import { obtenerRolUsuario } from '../../utils/usuarios';

function AdminMensajes({ usuarioActual = null }) {
  const [mensajes, setMensajes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [actualizandoId, setActualizandoId] = useState(null);
  const rol = obtenerRolUsuario(usuarioActual);
  const esAdmin = rol === 'admin';

  useEffect(() => {
    let activo = true;
    listarMensajesAPI()
      .then((datos) => {
        if (activo) {
          setMensajes(datos || []);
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
      setMensajes((await listarMensajesAPI()) || []);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  };

  const marcarLeido = async (mensaje) => {
    setActualizandoId(mensaje.id);
    setError('');
    try {
      const actualizado = await marcarMensajeLeidoAPI(mensaje.id);
      setMensajes((actuales) => actuales.map((item) => (item.id === actualizado.id ? actualizado : item)));
    } catch (err) {
      setError(err.message);
    } finally {
      setActualizandoId(null);
    }
  };

  const eliminar = async (mensaje) => {
    if (!window.confirm('¿Eliminar este mensaje de contacto?')) return;
    setActualizandoId(mensaje.id);
    setError('');
    try {
      await eliminarMensajeAPI(mensaje.id);
      setMensajes((actuales) => actuales.filter((item) => item.id !== mensaje.id));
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
          Mensajes de Contacto ({mensajes.length})
        </h2>
        <button type="button" className="btn-cancelar" onClick={recargar}>
          Recargar
        </button>
      </div>

      {error && <p role="alert" className="alerta-error">{error}</p>}
      {cargando && <p>Cargando mensajes...</p>}

      {!cargando && mensajes.length === 0 && (
        <div style={{ backgroundColor: '#f8fafc', padding: '1.5rem', borderRadius: '8px', border: '1px solid #e2e8f0', color: '#64748b', textAlign: 'center' }}>
          Aún no hay mensajes de contacto.
        </div>
      )}

      {!cargando && mensajes.length > 0 && (
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #e2e8f0', color: 'var(--color-secundario)', backgroundColor: '#f8fafc' }}>
              <th style={{ padding: '0.8rem' }}>Fecha</th>
              <th style={{ padding: '0.8rem' }}>Nombre</th>
              <th style={{ padding: '0.8rem' }}>Correo</th>
              <th style={{ padding: '0.8rem' }}>Asunto</th>
              <th style={{ padding: '0.8rem' }}>Mensaje</th>
              <th style={{ padding: '0.8rem' }}>Estado</th>
              <th style={{ padding: '0.8rem', textAlign: 'center' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {mensajes.map((mensaje) => (
              <tr key={mensaje.id} style={{ borderBottom: '1px solid #edf2f7' }}>
                <td style={{ padding: '0.8rem' }}>{new Date(mensaje.creadoEn).toLocaleString('es-CL')}</td>
                <td style={{ padding: '0.8rem', fontWeight: 'bold' }}>{mensaje.nombre}</td>
                <td style={{ padding: '0.8rem' }}>{mensaje.email}</td>
                <td style={{ padding: '0.8rem' }}>{mensaje.asunto || 'Sin asunto'}</td>
                <td style={{ padding: '0.8rem', maxWidth: '320px' }}>{mensaje.mensaje}</td>
                <td style={{ padding: '0.8rem' }}>
                  <span className="badge-estado">{mensaje.leido ? 'Leído' : 'Nuevo'}</span>
                </td>
                <td style={{ padding: '0.8rem', textAlign: 'center', whiteSpace: 'nowrap' }}>
                  {!mensaje.leido && (
                    <button
                      type="button"
                      className="boton"
                      style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem', marginRight: '0.4rem' }}
                      disabled={actualizandoId === mensaje.id}
                      onClick={() => marcarLeido(mensaje)}
                    >
                      Marcar leído
                    </button>
                  )}
                  {esAdmin && (
                    <button
                      type="button"
                      className="btn-cancelar"
                      disabled={actualizandoId === mensaje.id}
                      onClick={() => eliminar(mensaje)}
                    >
                      Eliminar
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

export default AdminMensajes;
