// src/pages/DashboardPage.jsx
import React, { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBuilding, faCalendarCheck, faTriangleExclamation, faUsers } from '@fortawesome/free-solid-svg-icons';

const metricsConfig = [
  { key: 'usuarios', label: 'Usuarios', endpoint: '/api/v1/usuarios', icon: faUsers, color: 'primary' },
  { key: 'espacios', label: 'Espacios', endpoint: '/api/v1/espacios', icon: faBuilding, color: 'success' },
  { key: 'reservas', label: 'Reservas', endpoint: '/api/v1/reservas', icon: faCalendarCheck, color: 'warning' },
  { key: 'incidencias', label: 'Incidencias', endpoint: '/api/v1/incidencias', icon: faTriangleExclamation, color: 'danger' }
];

export default function DashboardPage() {
  const [metrics, setMetrics] = useState({});
  const [error, setError] = useState('');

  useEffect(() => {
    const loadMetrics = async () => {
      try {
        const responses = await Promise.all(metricsConfig.map(({ endpoint }) => fetch(endpoint)));
        const bodies = await Promise.all(responses.map((response) => response.json()));

        if (responses.some((response) => !response.ok)) {
          throw new Error('Una o más estadísticas no pudieron cargarse.');
        }

        setMetrics(Object.fromEntries(metricsConfig.map(({ key }, index) => [
          key,
          Array.isArray(bodies[index]) ? bodies[index].length : 0
        ])));
      } catch (loadError) {
        setError(loadError.message);
      }
    };

    loadMetrics();
  }, []);

  return (
    <section>
      <div className="admin-page-heading admin-dashboard-heading">
        <div>
          <h1>Panel administrativo</h1>
          <p>Resumen general del sistema de reservas de espacios.</p>
        </div>
      </div>

      {error && <div className="alert alert-warning">{error}</div>}

      <div className="row g-4">
        {metricsConfig.map((metric) => (
          <div className="col-sm-6 col-xl-3" key={metric.key}>
            <div className={`admin-metric-card admin-metric-${metric.color}`}>
            <div className="d-flex justify-content-between align-items-center">
              <div>
                  <span>{metric.label}</span>
                  <strong>{metrics[metric.key] ?? '—'}</strong>
                </div>
                <div className="admin-metric-icon">
                  <FontAwesomeIcon icon={metric.icon} />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
