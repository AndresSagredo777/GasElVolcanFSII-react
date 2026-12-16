const FORMULARIO_URL = import.meta.env.VITE_FORMULARIO_API_URL;

export async function enviarFormularioAPI(datos) {
  const respuesta = await fetch(`${FORMULARIO_URL}/api/formularios`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  });

  const resultado = await respuesta.json().catch(() => ({}));

  if (!respuesta.ok) {
    throw new Error(resultado.error || `Error HTTP ${respuesta.status}`);
  }

  return resultado;
}