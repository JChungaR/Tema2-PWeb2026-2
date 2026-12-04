import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './Incidencias.css';

export default function MisIncidenciasPage() {
  const [incidencias, setIncidencias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // Ilumina el Navbar de verde
  useEffect(() => {
    const navLinks = document.querySelectorAll('.nav-link-custom');
    navLinks.forEach((link) => {
      if (link.textContent.trim() === 'Mis incidencias') {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  }, []);

  // Carga las incidencias reales desde el backend
  useEffect(() => {
    const cargarDatos = async () => {
      try {
        setCargando(true);
        setError('');

        // Consultamos tus incidencias y el catálogo de espacios para obtener los nombres
        const [resInc, resEsp] = await Promise.all([
          fetch('/api/v1/mis-incidencias'),
          fetch('/api/v1/espacios')
        ]);

        if (!resInc.ok) {
          throw new Error('No se pudieron cargar tus incidencias');
        }

        const dataInc = await resInc.json();
        const dataEsp = resEsp.ok ? await resEsp.json() : [];

        // Mapa rápido: id_espacio -> nombre del espacio
        const mapaEspacios = {};
        if (Array.isArray(dataEsp)) {
          dataEsp.forEach((esp) => {
            const id = esp.id || esp.id_espacio;
            mapaEspacios[id] = esp.codigo ? `${esp.nombre} ${esp.codigo}` : esp.nombre;
          });
        }

        const listaFormateada = (Array.isArray(dataInc) ? dataInc : []).map((inc) => {
          const infoEstado = mapearEstado(inc.estado);
          const idReal = inc.id_incidencia || inc.id;
          return {
            id: idReal,
            codigo: inc.codigo || `INC-${String(idReal || 0).padStart(4, '0')}`,
            espacio: inc.espacio || mapaEspacios[inc.id_espacio] || `Espacio #${inc.id_espacio}`,
            tipo: inc.tipo,
            fecha: formatearFecha(inc.fecha_detectada || inc.fecha_reporte || inc.created_at),
            estado: infoEstado.texto,
            badge: infoEstado.badge
          };
        });

        setIncidencias(listaFormateada);
      } catch (err) {
        console.error(err);
        setError(err.message || 'Error al conectar con el servidor');
      } finally {
        setCargando(false);
      }
    };

    cargarDatos();
  }, []);

  const formatearFecha = (fechaStr) => {
    if (!fechaStr) return '—';
    const fecha = new Date(fechaStr);
    if (isNaN(fecha.getTime())) return fechaStr;
    return fecha.toLocaleDateString('es-PE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const mapearEstado = (estadoRaw) => {
    const e = (estadoRaw || '').toLowerCase().trim();
    if (e === 'en_atencion' || e === 'en atención') {
      return { texto: 'En atención', badge: 'badge-atencion' };
    }
    if (e === 'resuelta') {
      return { texto: 'Resuelta', badge: 'badge-resuelta' };
    }
    if (e === 'desestimada') {
      return { texto: 'Desestimada', badge: 'badge-desestimada' };
    }
    return { texto: 'Recibida', badge: 'badge-recibida' };
  };

  return (
    <div className="incidencias-wrapper">
      <div className="incidencias-content">

        {/* Cabecera */}
        <div className="d-flex justify-content-between align-items-end">
          <div>
            <h1 className="incidencias-titulo">Mis incidencias</h1>
            <p className="incidencias-subtitulo">
              {cargando
                ? 'Cargando reportes...'
                : `${incidencias.length} ${incidencias.length === 1 ? 'reporte registrado' : 'reportes registrados'}`}
            </p>
          </div>
          <Link to="/estudiante/reportar-incidencia" className="btn-ulima">
            Reportar incidencia
          </Link>
        </div>

        {/* Mensaje de error si falla la petición */}
        {error && (
          <div className="alert alert-danger mt-3" role="alert">
            {error}
          </div>
        )}

        {/* Tabla de reportes (solo si hay datos) */}
        {!cargando && incidencias.length > 0 && (
          <div className="tabla-incidencias-card">
            <table className="tabla-incidencias">
              <thead>
                <tr>
                  <th>CÓDIGO</th>
                  <th>ESPACIO</th>
                  <th>TIPO</th>
                  <th>FECHA</th>
                  <th>ESTADO</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {incidencias.map((inc) => (
                  <tr key={inc.id || inc.codigo}>
                    <td><strong>{inc.codigo}</strong></td>
                    <td>{inc.espacio}</td>
                    <td>{inc.tipo}</td>
                    <td>{inc.fecha}</td>
                    <td><span className={`badge-estado ${inc.badge}`}>{inc.estado}</span></td>
                    <td className="text-end">
                      <Link
                        to={`/estudiante/incidencias/${inc.id}`}
                        className="fw-bold text-decoration-none"
                        style={{ color: '#12715d' }}
                      >
                        Ver detalle
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Alerta de notificación */}
        <div className="alerta-ulima">
          Cada cambio de estado te llega por correo. Si la incidencia impide usar el espacio, el encargado puede bloquear los bloques afectados.
        </div>

        {/* Estado vacío (solo se muestra cuando realmente no hay incidencias) */}
        {!cargando && incidencias.length === 0 && !error && (
          <div className="estado-vacio-card">
            <div className="estado-vacio-icon">
              <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
                <path d="M14.4 6L14 4H5v17h2v-7h5.6l.4 2h7V6z" />
              </svg>
            </div>
            <h3 className="estado-vacio-titulo">No has reportado incidencias</h3>
            <p className="estado-vacio-texto">
              Si encuentras un equipo con fallas o un espacio sucio,<br /> cuéntanoslo desde la ficha del espacio.
            </p>
            <Link to="/estudiante/reportar-incidencia" className="btn-ulima">
              Reportar incidencia
            </Link>
          </div>
        )}

      </div>

      {/* Pie de página */}
      <footer className="footer-ulima">
        <div>Universidad de Lima · Campus Monterrico</div>
        <div>
          <a href="#">Reglamento de uso</a>
          <a href="#">Mesa de ayuda</a>
        </div>
      </footer>
    </div>
  );
}