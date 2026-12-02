import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { listarEspacios } from './enterpriseEspaciosApi'
import './EspaciosPage.css'

export default function EspaciosPage() {
  const [espacios, setEspacios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const [tipo, setTipo] = useState('Todos')
  const [estado, setEstado] = useState('Todos')
  const [pabellon, setPabellon] = useState('Todos')

  useEffect(() => {
    let activo = true
    listarEspacios().then((datos) => activo && setEspacios(datos))
      .catch((err) => activo && setError(err.message))
      .finally(() => activo && setCargando(false))
    return () => { activo = false }
  }, [])

  const tipos = [...new Set(espacios.map((item) => item.tipo).filter(Boolean))]
  const pabellones = [...new Set(espacios.map((item) => item.pabellon).filter(Boolean))]
  const espaciosFiltrados = useMemo(() => espacios.filter((espacio) => {
    const texto = busqueda.toLowerCase().trim()
    return (!texto || String(espacio.codigo).toLowerCase().includes(texto) || String(espacio.nombre).toLowerCase().includes(texto)) &&
      (tipo === 'Todos' || espacio.tipo === tipo) && (estado === 'Todos' || espacio.estado === estado) &&
      (pabellon === 'Todos' || espacio.pabellon === pabellon)
  }), [espacios, busqueda, tipo, estado, pabellon])
  const hayFiltros = busqueda || tipo !== 'Todos' || estado !== 'Todos' || pabellon !== 'Todos'
  const limpiarFiltros = () => { setBusqueda(''); setTipo('Todos'); setEstado('Todos'); setPabellon('Todos') }

  return (
    <div className="container-fluid px-0">
      <div className="d-flex justify-content-between align-items-start mb-4">
        <div><h1 className="enterprise-title mb-1">Espacios</h1><p className="enterprise-subtitle mb-0">{espacios.length} espacios en Campus Monterrico</p></div>
        <Link to="/enterprise/espacios/nuevo" className="btn btn-enterprise px-4 py-2 fw-semibold">+ Nuevo espacio</Link>
      </div>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <div className="enterprise-card p-3 mb-3"><div className="row g-2">
        <div className="col-lg"><input className="form-control" placeholder="Buscar por código o nombre..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} /></div>
        <div className="col-lg-auto"><select className="form-select" value={tipo} onChange={(e) => setTipo(e.target.value)}><option value="Todos">Tipo: Todos</option>{tipos.map((valor) => <option key={valor}>{valor}</option>)}</select></div>
        <div className="col-lg-auto"><select className="form-select" value={estado} onChange={(e) => setEstado(e.target.value)}><option value="Todos">Estado: Todos</option><option>Disponible</option><option>Mantenimiento</option><option>De baja</option></select></div>
        <div className="col-lg-auto"><select className="form-select" value={pabellon} onChange={(e) => setPabellon(e.target.value)}><option value="Todos">Pabellón: Todos</option>{pabellones.map((valor) => <option key={valor}>{valor}</option>)}</select></div>
      </div></div>
      {hayFiltros && <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
        {tipo !== 'Todos' && <button className="badge-enterprise border-0 rounded px-2 py-1" onClick={() => setTipo('Todos')}>Tipo: {tipo} ×</button>}
        {estado !== 'Todos' && <button className="badge-enterprise border-0 rounded px-2 py-1" onClick={() => setEstado('Todos')}>Estado: {estado} ×</button>}
        {pabellon !== 'Todos' && <button className="badge-enterprise border-0 rounded px-2 py-1" onClick={() => setPabellon('Todos')}>Pabellón: {pabellon} ×</button>}
        {busqueda && <button className="badge-enterprise border-0 rounded px-2 py-1" onClick={() => setBusqueda('')}>Búsqueda: {busqueda} ×</button>}
        <button className="btn btn-link enterprise-link p-0 text-decoration-none fw-semibold" onClick={limpiarFiltros}>Limpiar todo</button>
      </div>}
      <div className="enterprise-card overflow-hidden"><div className="table-responsive"><table className="table enterprise-table mb-0 align-middle">
        <thead><tr><th className="px-4 py-3">CÓDIGO</th><th>NOMBRE</th><th>PABELLÓN</th><th>TIPO</th><th>AFORO</th><th>ESTADO</th><th>RESERVAS VIG.</th><th className="text-center">ACCIONES</th></tr></thead>
        <tbody>
          {espaciosFiltrados.map((espacio) => <tr key={espacio.id_espacio || espacio.codigo}>
            <td className="px-4 fw-semibold">{espacio.codigo}</td><td>{espacio.nombre}</td><td>{espacio.pabellon || espacio.sede || '—'}</td><td>{espacio.tipo}</td><td>{espacio.aforo}</td>
            <td><span className={`badge rounded ${espacio.estado === 'Disponible' ? 'enterprise-success' : espacio.estado === 'Mantenimiento' ? 'enterprise-warning' : 'text-secondary'}`} style={{ backgroundColor: espacio.estado === 'Disponible' ? '#E2F1EE' : espacio.estado === 'Mantenimiento' ? '#FCF4E5' : '#EEF1F1' }}>{espacio.estado}</span></td>
            <td>{espacio.reservas || 0}</td><td className="text-center"><Link to={`/enterprise/espacios/equipamiento/${encodeURIComponent(espacio.codigo)}`} className="btn btn-link enterprise-link fw-semibold text-decoration-none p-0">Editar</Link></td>
          </tr>)}
          {!cargando && espaciosFiltrados.length === 0 && <tr><td colSpan="8" className="text-center py-5 enterprise-subtitle">Sin resultados para estos filtros.</td></tr>}
          {cargando && <tr><td colSpan="8" className="text-center py-5 enterprise-subtitle">Cargando espacios...</td></tr>}
        </tbody>
      </table></div></div>
    </div>
  )
}
