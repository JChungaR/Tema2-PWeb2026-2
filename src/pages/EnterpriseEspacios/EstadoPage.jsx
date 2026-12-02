import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { cambiarEstado, obtenerEspacio } from './enterpriseEspaciosApi'
import './EstadoPage.css'

const ESTADOS = ['Mantenimiento', 'De baja', 'Disponible']

export default function EstadoPage() {
  const { codigo: parametro } = useParams()
  const codigo = (parametro || '').toUpperCase()
  const [espacio, setEspacio] = useState(null)
  const [estadoSeleccionado, setEstadoSeleccionado] = useState('Disponible')
  const [motivo, setMotivo] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState(false)
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    let activo = true
    obtenerEspacio(codigo)
      .then((datos) => {
        if (!activo) return
        setEspacio(datos); setEstadoSeleccionado(datos.estado || 'Disponible')
      })
      .catch((err) => { if (activo) { setError(true); setMensaje(err.message) } })
      .finally(() => activo && setCargando(false))
    return () => { activo = false }
  }, [codigo])

  async function guardarEstado(e) {
    e.preventDefault()
    if (!motivo.trim()) { setError(true); setMensaje('El motivo es obligatorio para cambiar el estado.'); return }
    try {
      setGuardando(true)
      const resultado = await cambiarEstado(codigo, estadoSeleccionado, motivo)
      setEspacio(resultado.espacio); setError(false)
      setMensaje(resultado.reservas_canceladas > 0
        ? `Estado guardado. Se cancelaron ${resultado.reservas_canceladas} reservas vigentes.`
        : 'Estado guardado correctamente.')
    } catch (err) { setError(true); setMensaje(err.message) }
    finally { setGuardando(false) }
  }

  if (cargando) return <main className="estado-fondo"><section className="estado-modal estado-no-encontrado"><h1>Cargando espacio...</h1></section></main>
  if (!espacio) return <main className="estado-fondo"><section className="estado-modal estado-no-encontrado"><h1>{mensaje || `No se encontró el espacio ${codigo}`}</h1><Link to="/enterprise" className="estado-volver">Volver al catálogo</Link></section></main>

  return (
    <main className="estado-fondo">
      <form className="estado-modal" onSubmit={guardarEstado}>
        <button type="button" className="estado-cerrar" onClick={() => window.history.back()} aria-label="Cerrar">×</button>
        <h1>Cambiar estado de {codigo}</h1>
        <label className="estado-label">NUEVO ESTADO</label>
        <div className="estado-opciones">{ESTADOS.map((estado) => <button key={estado} type="button" className={`estado-opcion ${estadoSeleccionado === estado ? 'seleccionada' : ''}`} onClick={() => { setEstadoSeleccionado(estado); setMensaje('') }} aria-pressed={estadoSeleccionado === estado}>{estado}</button>)}</div>
        <label className="estado-label" htmlFor="motivoEstado">MOTIVO (OBLIGATORIO)</label>
        <textarea id="motivoEstado" className="estado-motivo" value={motivo} onChange={(e) => { setMotivo(e.target.value); setMensaje('') }} placeholder="Explica el motivo del cambio de estado..." rows={3} required />
        <p className="estado-ayuda">El motivo quedará registrado en el historial del espacio.</p>
        {estadoSeleccionado !== 'Disponible' && <div className="estado-advertencia"><strong>Atención:</strong> se cancelarán {espacio.reservas || 0} reservas vigentes de este espacio.</div>}
        {mensaje && <div className={`estado-mensaje ${error ? 'error' : 'exito'}`} role="status">{mensaje}</div>}
        <div className="estado-acciones"><button type="button" className="estado-cancelar" onClick={() => window.history.back()}>Cancelar</button><button type="submit" className={`estado-confirmar ${estadoSeleccionado === 'Disponible' ? 'es-disponible' : ''}`} disabled={guardando}>{guardando ? 'Guardando...' : estadoSeleccionado === 'Disponible' ? 'Cambiar estado' : 'Cambiar estado y cancelar reservas'}</button></div>
      </form>
    </main>
  )
}
