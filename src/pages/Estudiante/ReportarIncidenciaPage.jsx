// /src/pages/Estudiante/ReportarIncidencia.jsx

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Incidencias.css';

const TIPOS_INCIDENCIA = [
  'Equipo con fallas',
  'Limpieza',
  'Mobiliario dañado',
  'Falta de equipamiento',
  'Otro'
];

const EQUIPAMIENTOS_OPCIONES = [
  'Computadoras',
  'Proyector',
  'Tomacorrientes',
  'Pizarra acrílica',
  'Televisor',
  'Mesa de trabajo'
];

export default function ReportarIncidenciaPage() {
  const navigate = useNavigate();
  const hoy = new Date().toISOString().split('T')[0];

  const [espacios, setEspacios] = useState([]);
  const [bloques, setBloques] = useState([]);

  const [idEspacio, setIdEspacio] = useState('');
  const [idBloque, setIdBloque] = useState('');
  const [tipo, setTipo] = useState('Equipo con fallas');
  const [equipamiento, setEquipamiento] = useState([]);
  const [descripcion, setDescripcion] = useState('');
  const [fecha, setFecha] = useState(hoy);

  const [errores, setErrores] = useState({});
  const [errorServidor, setErrorServidor] = useState('');
  const [enviando, setEnviando] = useState(false);

  // Ilumina el Navbar en "Mis incidencias"
  useEffect(() => {
    const navLinks = document.querySelectorAll('.nav-link-custom, .nav-link');
    navLinks.forEach((link) => {
      if (link.textContent.trim() === 'Mis incidencias') {
        link.classList.add('active');
        link.style.color = '#12715d';
        link.style.fontWeight = '700';
      } else {
        link.classList.remove('active');
      }
    });
  }, []);

  // Carga espacios y bloques horarios reales desde la BD
  useEffect(() => {
    const cargarCatalogos = async () => {
      try {
        const [resEsp, resBloq] = await Promise.all([
          fetch('/api/v1/espacios'),
          fetch('/api/v1/bloques')
        ]);

        if (resEsp.ok) {
          const dataEsp = await resEsp.json();
          const listaEsp = Array.isArray(dataEsp) ? dataEsp : (dataEsp.data || []);
          setEspacios(listaEsp);
          if (listaEsp.length > 0) {
            setIdEspacio(String(listaEsp[0].id_espacio || listaEsp[0].id));
          }
        }

        if (resBloq.ok) {
          const dataBloq = await resBloq.json();
          const listaBloq = Array.isArray(dataBloq) ? dataBloq : (dataBloq.data || []);
          setBloques(listaBloq);
          if (listaBloq.length > 0) {
            setIdBloque(String(listaBloq[0].id_bloque || listaBloq[0].id));
          }
        }
      } catch (err) {
        console.error('Error al cargar catálogos:', err);
      }
    };
    cargarCatalogos();
  }, []);

  const toggleEq = (item) => {
    if (equipamiento.includes(item)) {
      setEquipamiento(equipamiento.filter((i) => i !== item));
    } else {
      setEquipamiento([...equipamiento, item]);
    }
  };

  const validarFormulario = () => {
    const nuevosErrores = {};

    if (!idEspacio) {
      nuevosErrores.idEspacio = 'Selecciona un espacio del campus.';
    }
    if (!tipo) {
      nuevosErrores.tipo = 'Selecciona el tipo de incidencia.';
    }
    if (!descripcion.trim() || descripcion.trim().length < 10) {
      nuevosErrores.descripcion = 'Ingresa una descripción de al menos 10 caracteres.';
    } else if (descripcion.length > 500) {
      nuevosErrores.descripcion = 'La descripción no debe superar los 500 caracteres.';
    }
    if (!fecha) {
      nuevosErrores.fecha = 'Indica la fecha en que se detectó.';
    }

    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const enviarReporte = async (e) => {
    e.preventDefault();
    setErrorServidor('');

    if (!validarFormulario()) return;

    try {
      setEnviando(true);

      const detalleEquipos = equipamiento.length > 0
        ? ` [Equipamiento afectado: ${equipamiento.join(', ')}]`
        : '';
      const descripcionCompleta = `${descripcion.trim()}${detalleEquipos}`;

      const response = await fetch('/api/v1/estudiante/incidencias', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_espacio: Number(idEspacio),
          id_bloque: idBloque ? Number(idBloque) : null,
          tipo,
          descripcion: descripcionCompleta,
          fecha_detectada: fecha
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'No se pudo registrar la incidencia.');
      }

      navigate('/estudiante/mis-incidencias');
    } catch (err) {
      console.error('Error al enviar reporte:', err);
      setErrorServidor(err.message || 'Error al conectar con el servidor.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="incidencias-wrapper">
      <div className="incidencias-content">

        <div className="breadcrumb-text">
          Ficha del espacio / <b>Reportar incidencia</b>
        </div>

        <div className="card-formulario">
          <h2 className="incidencias-titulo fs-3 mb-1">Reportar una incidencia</h2>
          <p className="incidencias-subtitulo mb-4" style={{ marginBottom: '32px' }}>
            El encargado del espacio recibirá el reporte y podrás seguir su avance.
          </p>

          {errorServidor && (
            <div className="alert alert-danger mb-4" role="alert">
              {errorServidor}
            </div>
          )}

          <form onSubmit={enviarReporte} noValidate>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
              <div>
                <label className="form-label-ulima">ESPACIO</label>
                <select
                  className="form-control-ulima"
                  value={idEspacio}
                  onChange={(e) => setIdEspacio(e.target.value)}
                >
                  {espacios.length === 0 ? (
                    <option value="">Cargando espacios...</option>
                  ) : (
                    espacios.map((esp) => {
                      const id = esp.id_espacio || esp.id;
                      const etiqueta = esp.codigo ? `${esp.nombre} (${esp.codigo})` : esp.nombre;
                      return (
                        <option key={id} value={id}>
                          {etiqueta}
                        </option>
                      );
                    })
                  )}
                </select>
                {errores.idEspacio && (
                  <small className="text-danger d-block mt-1">{errores.idEspacio}</small>
                )}
              </div>

              <div>
                <label className="form-label-ulima">TIPO DE INCIDENCIA</label>
                <select
                  className="form-control-ulima"
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value)}
                >
                  {TIPOS_INCIDENCIA.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
                <small style={{ fontSize: '11px', color: '#6c757d', display: 'block', marginTop: '6px' }}>
                  Equipo con fallas · limpieza · mobiliario dañado · falta de equipamiento · otro.
                </small>
                {errores.tipo && (
                  <small className="text-danger d-block mt-1">{errores.tipo}</small>
                )}
              </div>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label className="form-label-ulima">EQUIPAMIENTO AFECTADO</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
                {EQUIPAMIENTOS_OPCIONES.map((eq) => (
                  <button
                    type="button"
                    key={eq}
                    onClick={() => toggleEq(eq)}
                    className={`btn-equipamiento ${equipamiento.includes(eq) ? 'active' : ''}`}
                  >
                    {eq}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label className="form-label-ulima">DESCRIPCIÓN</label>
              <textarea
                className="form-control-ulima"
                rows="4"
                maxLength={500}
                placeholder="Describe qué ocurrió, qué equipo falla y en qué ubicación exacta del espacio..."
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                style={{ resize: 'vertical' }}
              ></textarea>
              <div className="d-flex justify-content-between mt-1">
                {errores.descripcion ? (
                  <small className="text-danger">{errores.descripcion}</small>
                ) : (
                  <small style={{ fontSize: '11px', color: '#6c757d' }}>Mínimo 10 caracteres, máximo 500.</small>
                )}
                <small style={{ fontSize: '11px', color: '#6c757d' }}>{descripcion.length}/500</small>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '32px' }}>
              <div>
                <label className="form-label-ulima">FECHA EN QUE SE DETECTÓ</label>
                <input
                  type="date"
                  className="form-control-ulima"
                  value={fecha}
                  max={hoy}
                  onChange={(e) => setFecha(e.target.value)}
                />
                {errores.fecha && (
                  <small className="text-danger d-block mt-1">{errores.fecha}</small>
                )}
              </div>

              <div>
                <label className="form-label-ulima">BLOQUE EN QUE SE DETECTÓ</label>
                <select
                  className="form-control-ulima"
                  value={idBloque}
                  onChange={(e) => setIdBloque(e.target.value)}
                >
                  <option value="">Selecciona un bloque (opcional)</option>
                  {bloques.map((b) => {
                    const id = b.id_bloque || b.id;
                    const etiqueta = b.hora_inicio && b.hora_fin
                      ? `${b.hora_inicio.slice(0, 5)} – ${b.hora_fin.slice(0, 5)}`
                      : (b.nombre || `Bloque #${id}`);
                    return (
                      <option key={id} value={id}>{etiqueta}</option>
                    );
                  })}
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '24px', borderTop: '1px solid #e9ecef', paddingTop: '24px' }}>
              <button
                type="button"
                onClick={() => navigate('/estudiante/mis-incidencias')}
                className="btn-ulima-text px-0"
                disabled={enviando}
              >
                Cancelar
              </button>
              <button type="submit" className="btn-ulima" disabled={enviando}>
                {enviando ? 'Enviando...' : 'Enviar reporte'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
