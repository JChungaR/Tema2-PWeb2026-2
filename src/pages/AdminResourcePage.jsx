import React, { useEffect, useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagnifyingGlass, faRotateRight } from '@fortawesome/free-solid-svg-icons';

const getValue = (record, path) => path
  .split('.')
  .reduce((value, key) => value?.[key], record);

const formatValue = (value) => {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'Sí' : 'No';
  return String(value);
};

export default function AdminResourcePage({ title, description, endpoint, columns, icon }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const loadRecords = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(endpoint, { headers: { Accept: 'application/json' } });
      const body = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(body?.error || body?.message || 'No se pudieron cargar los datos.');
      }

      const data = Array.isArray(body) ? body : body?.data?.list || body?.data || [];
      setRecords(Array.isArray(data) ? data : []);
    } catch (loadError) {
      setError(loadError.message || 'No se pudieron cargar los datos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, [endpoint]);

  const filteredRecords = useMemo(() => {
    const term = search.trim().toLocaleLowerCase('es');
    if (!term) return records;

    return records.filter((record) => columns.some((column) => (
      formatValue(getValue(record, column.key)).toLocaleLowerCase('es').includes(term)
    )));
  }, [columns, records, search]);

  return (
    <section className="admin-panel-card">
      <div className="admin-page-heading">
        <div>
          <h1>
            <FontAwesomeIcon icon={icon} />
            {title}
          </h1>
          <p>{description}</p>
        </div>

        <button className="btn btn-outline-success" type="button" onClick={loadRecords} disabled={loading}>
          <FontAwesomeIcon icon={faRotateRight} className={loading ? 'fa-spin' : ''} />
          Actualizar
        </button>
      </div>

      <div className="admin-table-toolbar">
        <div className="admin-search">
          <FontAwesomeIcon icon={faMagnifyingGlass} />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar en esta lista"
            aria-label={`Buscar en ${title}`}
          />
        </div>
        <span>{filteredRecords.length} registro{filteredRecords.length === 1 ? '' : 's'}</span>
      </div>

      {error && <div className="alert alert-danger mb-3">{error}</div>}

      <div className="table-responsive">
        <table className="table admin-data-table align-middle mb-0">
          <thead>
            <tr>
              {columns.map((column) => <th key={column.key}>{column.label}</th>)}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={columns.length} className="admin-empty-state">Cargando información…</td></tr>
            ) : filteredRecords.length === 0 ? (
              <tr><td colSpan={columns.length} className="admin-empty-state">No se encontraron registros.</td></tr>
            ) : filteredRecords.map((record, index) => (
              <tr key={record.id_usuario || record.id_espacio || record.id_reserva || record.id_incidencia || record.id_equipamiento || index}>
                {columns.map((column) => {
                  const value = getValue(record, column.key);
                  return (
                    <td key={column.key}>
                      {column.badge
                        ? <span className={`admin-status admin-status-${String(value || 'sin-estado').toLowerCase()}`}>{formatValue(value)}</span>
                        : formatValue(value)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
