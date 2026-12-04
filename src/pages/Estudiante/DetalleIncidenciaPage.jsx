import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import './Incidencias.css';

export default function DetalleIncidenciaPage() {
  const { id } = useParams();

  const [incidencia, setIncidencia] = useState(null);
  const [nombreEspacio, setNombreEspacio] = useState('');
  const [comentario, setComentario] = useState('');
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const navLinks = document.querySelectorAll('.nav-link-custom, .nav-link');
    navLinks.forEach((link) => {
      if (link.textContent.trim() === 'Mis incidencias') {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  }, []);

  const cargarDetalle = async () => {
    try {
      setCargando(true);
      setError('');

      const [resInc, resEsp] = await Promise.all([
        fetch(`/api/v1/estudiante/incidencias/${id}`),
        fetch('/api/v1/espacios')
      ]);

      const dataInc = await resInc.json();
      if (!resInc.ok) {
        throw new Error(dataInc.error || 'Incidencia no encontrada');
      }

      setIncidencia(dataInc);

      if (resEsp.ok) {
        const dataEsp = await resEsp.json();
        const listaEsp = Array.isArray(dataEsp) ? dataEsp : (dataEsp.data || []);
        const esp = listaEsp.find(
          (e) => Number(e.id_espacio || e.id) === Number(dataInc.id_espacio)
        );
        if (esp) {
          setNombreEspacio(esp.codigo ? `${esp.nombre} (${esp.codigo})` : esp.nombre);
        }
      }
    } catch (err) {
      setError(err.message || 'Error al cargar el detalle');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDetalle();
  }, [id]);

  const enviarComentario = async (e) => {
    e.preventDefault();
    if (!comentario.trim()) return;

    try {
      setEnviando(true);
      const res = await fetch(`/api/v1/estudiante/incidencias/${id}/seguimientos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ comentario: comentario.trim() })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'No se pudo agregar el comentario');
      }

      setComentario('');
      await cargarDetalle();
    } catch (err) {
      alert(err.message);
    } finally {
      setEnviando(false);
    }
  };

  const mapearEstado = (estadoRaw) => {
    const e = (estadoRaw || '').toLowerCase().trim();
    if (e === 'en_atencion' || e === 'en atención') {
      return { texto: 'En atención', badge: 'badge-atencion' };
    }
    if (e === 'resuelta') {
      return { texto: 'Resuelta', badge: 'badge-resuelta' };
    }
    return { texto: 'Recibida', badge: 'badge-recibida' };
  };

  if (cargando) {
    return (
      <div className="incidencias-wrapper">
        <div className="incidencias-content">
          <p className="incidencias-subtitulo">Cargando detalle de incidencia...</p>
        </div>
      </div>
    );
  }

  if (error || !incidencia) {
    return (
      <div className="incidencias-wrapper">
        <div className="incidencias-content">
          <p className="incidencias-subtitulo">{error || 'Incidencia no encontrada.'}</p>
          <Link to="/estudiante/mis-incidencias" className="btn-ulima-text px-0">
            Volver a mis incidencias
          </Link>
        </div>
      </div>
    );
  }

  const infoEstado = mapearEstado(incidencia.estado);
  const seguimientos = Array.isArray(incidencia.seguimientos) ? incidencia.seguimientos : [];

  return (
    <div className="incidencias-wrapper">
      <div className="incidencias-content">

        <div className="breadcrumb-text">
          <Link to="/estudiante/mis-incidencias" className="text-decoration-none text-muted">
            Mis incidencias
          </Link>{' '}
          / <b>{incidencia.codigo}</b>
        </div>

        <div className="d-flex align-items-center gap-3 mb-2">
          <h1 className="incidencias-titulo mb-0">{incidencia.codigo}</h1>
          <span className={`badge-estado ${infoEstado.badge}`}>{infoEstado.texto}</span>
        </div>
        <p className="incidencias-subtitulo mb-4">
          Detectada el {incidencia.fecha_detectada}
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '24px' }}>
          {/* Datos principales */}
          <div className="card-formulario">
            <h3 className="fs-5 fw-bold mb-4">Datos de la incidencia</h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
              <div>
                <span className="form-label-ulima">ESPACIO</span>
                <p className="mb-0 fw-semibold">{nombreEspacio || `Espacio #${incidencia.id_espacio}`}</p>
              </div>
              <div>
                <span className="form-label-ulima">TIPO</span>
                <p className="mb-0 fw-semibold">{incidencia.tipo}</p>
              </div>
            </div>

            <div className="mb-3">
              <span className="form-label-ulima">DESCRIPCIÓN</span>
              <p className="mb-0">{incidencia.descripcion}</p>
            </div>

            {incidencia.descripcion_solucion && (
              <div className="alerta-ulima mt-4 mb-0">
                <strong>Solución registrada ({incidencia.fecha_solucion || 'Cerrada'}):</strong>{' '}
                {incidencia.descripcion_solucion}
              </div>
            )}
          </div>

          {/* Trazabilidad y comentarios */}
          <div className="card-formulario">
            <h3 className="fs-5 fw-bold mb-3">Seguimiento</h3>

            {seguimientos.length === 0 ? (
              <p className="text-muted small">Aún no hay actualizaciones registradas.</p>
            ) : (
              <ul className="list-unstyled mb-4">
                {seguimientos.map((seg, idx) => (
                  <li key={seg.id_seguimiento || idx} className="mb-3 pb-2 border-bottom">
                    <div className="fw-semibold small">{seg.comentario}</div>
                    <small className="text-muted">
                      {seg.fecha_hora || seg.fecha || seg.created_at || ''}
                    </small>
                  </li>
                ))}
              </ul>
            )}

            {incidencia.estado?.toLowerCase() !== 'resuelta' && (
              <form onSubmit={enviarComentario}>
                <label className="form-label-ulima">AGREGAR INFORMACIÓN</label>
                <textarea
                  className="form-control-ulima mb-2"
                  rows="3"
                  placeholder="Añade algún detalle adicional para el encargado..."
                  value={comentario}
                  onChange={(e) => setComentario(e.target.value)}
                />
                <button
                  type="submit"
                  className="btn-ulima w-100"
                  disabled={enviando || !comentario.trim()}
                >
                  {enviando ? 'Enviando...' : 'Enviar comentario'}
                </button>
              </form>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}