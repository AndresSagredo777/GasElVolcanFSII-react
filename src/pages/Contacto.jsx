import { useState } from 'react';
import { enviarMensajeAPI } from '../services/formularioApi';

function Contacto({ enviarMensaje = enviarMensajeAPI }) {
  const [form, setForm] = useState({ nombre: '', email: '', asunto: '', mensaje: '' });
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
    if (enviado) setEnviado(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nombre.trim() || !form.email.trim() || !form.mensaje.trim()) {
      setError('Completa nombre, correo y mensaje.');
      return;
    }

    setEnviando(true);
    setError('');
    try {
      await enviarMensaje({
        nombre: form.nombre.trim(),
        email: form.email.trim(),
        asunto: form.asunto.trim() || null,
        mensaje: form.mensaje.trim(),
      });
      setEnviado(true);
      setForm({ nombre: '', email: '', asunto: '', mensaje: '' });
    } catch (err) {
      setError(err.message || 'No se pudo enviar el mensaje.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <main className="contenedor-principal">
      <div className="tarjeta-login" style={{ maxWidth: '600px' }}>
        <h1 className="titulo-login">Contacto y Soporte</h1>
        <p style={{ textAlign: 'center', color: '#64748b', marginBottom: '1.5rem' }}>
          ¿Tienes dudas con tu pedido o consulta sobre entregas empresariales?
        </p>

        {enviado && (
          <div className="alerta-error" style={{ backgroundColor: '#c6f6d5', color: '#22543d', borderLeftColor: '#38a169' }}>
            Mensaje enviado correctamente. Te contactaremos a la brevedad.
          </div>
        )}

        {error && <p role="alert" className="alerta-error">{error}</p>}

        <form onSubmit={handleSubmit} className="form-login">
          <div className="grupo-campo">
            <label>Nombre Completo</label>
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
            <label>Correo Electrónico</label>
            <input
              type="email"
              name="email"
              required
              value={form.email}
              onChange={handleChange}
              placeholder="correo@ejemplo.cl"
            />
          </div>

          <div className="grupo-campo">
            <label>Asunto</label>
            <input
              type="text"
              name="asunto"
              value={form.asunto}
              onChange={handleChange}
              placeholder="Consulta sobre reparto"
            />
          </div>

          <div className="grupo-campo">
            <label>Mensaje</label>
            <textarea
              name="mensaje"
              required
              rows="4"
              value={form.mensaje}
              onChange={handleChange}
              placeholder="Escribe tu mensaje aquí..."
              style={{
                padding: '0.7rem',
                borderRadius: '6px',
                border: '1px solid #cbd5e1',
                fontFamily: 'inherit',
              }}
            />
          </div>

          <button type="submit" className="boton btn-login-submit" disabled={enviando}>
            {enviando ? 'Enviando...' : 'Enviar Mensaje'}
          </button>
        </form>
      </div>
    </main>
  );
}

export default Contacto;