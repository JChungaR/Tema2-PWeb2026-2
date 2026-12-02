const BASE_URL = '/api/v1/enterprise/espacios'

async function solicitar(url, opciones = {}) {
  const respuesta = await fetch(url, {
    credentials: 'same-origin',
    ...opciones,
    headers: { 'Content-Type': 'application/json', ...opciones.headers },
  })
  const datos = await respuesta.json().catch(() => ({}))
  if (!respuesta.ok) {
    throw new Error(datos.error || datos.message || 'No se pudo completar la operación.')
  }
  return datos
}

export const listarEspacios = () => solicitar(BASE_URL)
export const obtenerEspacio = (codigo) => solicitar(`${BASE_URL}/${encodeURIComponent(codigo)}`)
export const crearEspacio = (datos) => solicitar(BASE_URL, { method: 'POST', body: JSON.stringify(datos) })
export const listarTiposEquipamiento = () => solicitar(`${BASE_URL}/equipamientos`)
export const guardarEquipamiento = (codigo, items) => solicitar(`${BASE_URL}/${encodeURIComponent(codigo)}/equipamiento`, { method: 'PUT', body: JSON.stringify({ items }) })
export const listarHorarios = (codigo) => solicitar(`${BASE_URL}/${encodeURIComponent(codigo)}/horarios`)
export const guardarHorarios = (codigo, horarios) => solicitar(`${BASE_URL}/${encodeURIComponent(codigo)}/horarios`, { method: 'PUT', body: JSON.stringify({ horarios }) })
export const cambiarEstado = (codigo, estado, motivo) => solicitar(`${BASE_URL}/${encodeURIComponent(codigo)}/estado`, { method: 'PUT', body: JSON.stringify({ estado, motivo }) })
