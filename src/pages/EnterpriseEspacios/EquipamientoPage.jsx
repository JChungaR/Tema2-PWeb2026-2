import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { guardarEquipamiento, listarTiposEquipamiento, obtenerEspacio } from './enterpriseEspaciosApi'
import './EquipamientoPage.css'

export default function EquipamientoPage() {
  const { codigo: parametro } = useParams()
  const codigo = (parametro || '').toUpperCase()
  const [espacio, setEspacio] = useState(null)
  const [equipamiento, setEquipamiento] = useState([])
  const [original, setOriginal] = useState([])
  const [tipos, setTipos] = useState([])
  const [tipoNuevo, setTipoNuevo] = useState('')
  const [cantidadNueva, setCantidadNueva] = useState('1')
  const [mensaje, setMensaje] = useState('')
  const [tipoMensaje, setTipoMensaje] = useState('exito')
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    let activo = true
    setCargando(true)
    Promise.all([obtenerEspacio(codigo), listarTiposEquipamiento()])
      .then(([datosEspacio, catalogo]) => {
        if (!activo) return
        const items = datosEspacio.equipamiento || []
        setEspacio(datosEspacio); setEquipamiento(items); setOriginal(items)
        const nombres = catalogo.map((item) => item.nombre)
        setTipos(nombres); setTipoNuevo(nombres[0] || '')
      })
      .catch((error) => activo && setMensaje(error.message))
      .finally(() => activo && setCargando(false))
    return () => { activo = false }
  }, [codigo])

  function agregarItem(e) {
    e.preventDefault()
    const cantidad = Number(cantidadNueva)
    if (!tipoNuevo || !Number.isInteger(cantidad) || cantidad <= 0) {
      setTipoMensaje('error'); setMensaje('Ingresa un equipo y una cantidad entera mayor que cero.'); return
    }
    setEquipamiento((actual) => {
      const existente = actual.find((item) => item.nombre === tipoNuevo)
      return existente
        ? actual.map((item) => item.nombre === tipoNuevo ? { ...item, cantidad: Number(item.cantidad) + cantidad } : item)
        : [...actual, { id: `nuevo-${tipoNuevo}`, nombre: tipoNuevo, cantidad }]
    })
    setMensaje('')
  }

  async function guardar() {
    try {
      setGuardando(true)
      const actualizado = await guardarEquipamiento(codigo, equipamiento)
      const items = actualizado.equipamiento || []
      setEquipamiento(items); setOriginal(items); setEspacio(actualizado)
      setTipoMensaje('exito'); setMensaje('Equipamiento guardado correctamente.')
    } catch (error) {
      setTipoMensaje('error'); setMensaje(error.message)
    } finally { setGuardando(false) }
  }

  if (cargando) return <main className="equip-page"><div className="equip-alerta">Cargando equipamiento...</div></main>
  if (!espacio) return <main className="equip-page"><div className="equip-alerta equip-alerta-error">{mensaje || `No se encontró el espacio ${codigo}.`}</div><Link to="/enterprise" className="equip-link">← Volver al catálogo</Link></main>

  const ubicacion = [espacio.pabellon || espacio.sede, espacio.piso ? `piso ${espacio.piso}` : null].filter(Boolean).join(', ')
  return (
    <main className="equip-page">
      <div className="equip-breadcrumb"><Link to="/enterprise">Espacios</Link><span>/</span><span>{codigo}</span><span>/</span><strong>Equipamiento</strong></div>
      <nav className="equip-tabs" aria-label="Configuración del espacio">
        <Link to={`/enterprise/espacios/equipamiento/${codigo}`} className="equip-tab equip-tab-activa">Equipamiento</Link>
        <Link to={`/enterprise/espacios/detalle/${codigo}`} className="equip-tab">Datos generales</Link>
        <Link to={`/enterprise/espacios/horario/${codigo}`} className="equip-tab">Horario de atención</Link>
        <Link to={`/enterprise/espacios/estado/${codigo}`} className="equip-tab">Estado</Link>
      </nav>
      {mensaje && <div className={`equip-alerta ${tipoMensaje === 'error' ? 'equip-alerta-error' : 'equip-alerta-exito'}`} role="status">{mensaje}</div>}
      <div className="equip-layout">
        <section className="equip-card equip-card-principal">
          <div className="equip-titulo-fila"><h1>Equipamiento de {codigo}</h1><span>{equipamiento.length} ítems registrados</span></div>
          {equipamiento.length ? <div className="equip-tabla-contenedor"><table className="equip-tabla"><thead><tr><th>ÍTEM</th><th>CANTIDAD</th><th /></tr></thead><tbody>
            {equipamiento.map((item) => <tr key={item.id_equipamiento || item.id || item.nombre}><td>{item.nombre}</td><td>{item.cantidad}</td><td className="equip-celda-accion"><button className="equip-eliminar" onClick={() => setEquipamiento((actual) => actual.filter((actualItem) => actualItem.nombre !== item.nombre))}>Eliminar</button></td></tr>)}
          </tbody></table></div> : <div className="equip-vacio-tabla">Todavía no has agregado equipamiento a este espacio.</div>}
          <form className="equip-form-agregar" onSubmit={agregarItem}>
            <select aria-label="Tipo de equipamiento" value={tipoNuevo} onChange={(e) => setTipoNuevo(e.target.value)}>{tipos.map((nombre) => <option key={nombre}>{nombre}</option>)}</select>
            <input type="number" aria-label="Cantidad" min="1" step="1" value={cantidadNueva} onChange={(e) => setCantidadNueva(e.target.value)} />
            <button type="submit" className="equip-btn equip-btn-principal">Agregar ítem</button>
          </form>
          <div className="equip-acciones"><button className="equip-btn equip-btn-texto" onClick={() => { setEquipamiento(original); setMensaje('') }}>Descartar</button><button className="equip-btn equip-btn-principal" onClick={guardar} disabled={guardando}>{guardando ? 'Guardando...' : 'Guardar equipamiento'}</button></div>
        </section>
        <aside className="equip-columna-lateral">
          <section className="equip-card equip-resumen"><span className="equip-etiqueta">ESPACIO</span><h2>{espacio.nombre}</h2><p>{ubicacion} · Aforo {espacio.aforo}</p><span className={`equip-estado ${espacio.estado === 'Disponible' ? 'equip-estado-disponible' : espacio.estado === 'Mantenimiento' ? 'equip-estado-mantenimiento' : 'equip-estado-otro'}`}>{espacio.estado}</span></section>
          <div className="equip-nota">El equipamiento registrado alimenta los filtros de búsqueda de los estudiantes y el formulario de incidencias.</div>
          <section className="equip-card equip-sin-equipo"><span className="equip-etiqueta">ESPACIO SIN EQUIPAMIENTO</span>{equipamiento.length === 0 ? <div className="equip-vacio"><span className="equip-icono-vacio">⌗</span><h3>Sin equipamiento registrado</h3><p>Así se ve el estado vacío para un espacio recién creado.</p></div> : <div className="equip-resumen-equipos"><strong>{equipamiento.length} tipos de equipamiento</strong><p>Total de unidades: {equipamiento.reduce((total, item) => total + Number(item.cantidad || 0), 0)}</p></div>}</section>
        </aside>
      </div>
    </main>
  )
}
