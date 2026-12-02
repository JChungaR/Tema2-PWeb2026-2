const BASE_URL = '/api/v1/enterprise/operacion'

async function solicitar(ruta, opciones = {}) {
  const respuesta = await fetch(`${BASE_URL}${ruta}`, {
    credentials: 'same-origin',
    ...opciones,
    headers: { 'Content-Type': 'application/json' },
  })
  const datos = await respuesta.json().catch(() => ({}))
  if (!respuesta.ok) {
    throw new Error(datos.message || datos.error || 'No se pudo completar la operación.')
  }
  return datos
}

const enviar = (ruta, datos) => solicitar(ruta, { method: 'POST', body: JSON.stringify(datos) })

export const listarEspacios = () => solicitar('/espacios')
export const listarReservas = (filtros) => solicitar(`/reservas?${new URLSearchParams(filtros)}`)
export const obtenerReserva = (id) => solicitar(`/reservas/${encodeURIComponent(id)}`)
export const registrarLlegada = (id) => enviar(`/reservas/${id}/llegada`, {})
export const registrarInasistencia = (id) => enviar(`/reservas/${id}/inasistencia`, {})
export const cancelarReserva = (id, motivo, detalle) => enviar(`/reservas/${id}/cancelar`, { motivo, detalle })
export const previsualizarBloqueo = (filtros) => solicitar(`/bloqueos?${new URLSearchParams(filtros)}`)
export const registrarBloqueo = (datos) => enviar('/bloqueos', datos)
export const fechaDeLima = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima' }).format(new Date())
