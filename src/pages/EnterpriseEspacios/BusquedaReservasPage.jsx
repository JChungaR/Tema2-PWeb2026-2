// src/pages/EnterpriseEspacios/BusquedaReservasPage.jsx

import React, {
  useEffect,
  useState
} from 'react';

import { listarEspacios, listarReservas } from './enterpriseOperacionApi';
import './BusquedaReservasPage.css';


function BusquedaReservasPage() {

  const [searchText, setSearchText] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [spaceFilter, setSpaceFilter] = useState('Todos');
  const [statusFilter, setStatusFilter] = useState('Todos');
  const [spaces, setSpaces] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [spaceError, setSpaceError] = useState('');

  useEffect(() => {
    let active = true;
    listarEspacios()
      .then((items) => { if (active) setSpaces(items); })
      .catch((failure) => { if (active) setSpaceError(failure.message); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setReservations([]);
    listarReservas({
      texto: activeSearch,
      ...(spaceFilter !== 'Todos' && { espacio: spaceFilter }),
    })
      .then((items) => { if (active) setReservations(items); })
      .catch((failure) => { if (active) setError(failure.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [activeSearch, spaceFilter]);

  const statuses = ['Todos', 'Pendiente', 'Confirmada', 'En curso', 'Inasistencia', 'Cancelada', 'Atendida'];
  const filteredReservations = reservations.filter((item) => statusFilter === 'Todos' || item.status === statusFilter);

  const handleSearch = (event) => {
    event.preventDefault();
    setActiveSearch(searchText.trim());
  };

  // =====================================================
  // CLASE DEL ESTADO
  // =====================================================

  const getStatusClass = (status) => {

    if (status === 'Confirmada') {
      return 'search-status-confirmed';
    }

    if (status === 'En curso') {
      return 'search-status-progress';
    }

    if (status === 'Inasistencia') {
      return 'search-status-no-show';
    }

    if (status === 'Cancelada') {
      return 'search-status-cancelled';
    }

    if (status === 'Atendida') {
      return 'search-status-attended';
    }

    return '';

  };


  // =====================================================
  // RENDER
  // =====================================================

  return (

    <div className="search-reservations-page">


      {/* =================================================
          TÍTULO
          ================================================= */}

      <h1 className="search-reservations-title">
        Búsqueda de reservas
      </h1>


      {/* =================================================
          FILTROS
          ================================================= */}

      <form
        className="search-reservations-filters"
        onSubmit={handleSearch}
      >


        {/* BÚSQUEDA */}

        <input
          type="text"
          className="search-reservations-input"
          value={searchText}
          onChange={(event) =>
            setSearchText(
              event.target.value
            )
          }
          placeholder="Código o usuario"
        />


        {/* ESPACIO */}

        <select
          className="search-reservations-select"
          value={spaceFilter}
          onChange={(event) =>
            setSpaceFilter(
              event.target.value
            )
          }
        >

          <option value="Todos">Todos</option>
          {spaces.map((space) => (
            <option key={space.codigo} value={space.codigo}>{space.nombre}</option>
          ))}

        </select>


        {/* ESTADO */}

        <select
          className="search-reservations-select"
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(
              event.target.value
            )
          }
        >

          {statuses.map(status => (

            <option
              key={status}
              value={status}
            >
              Estado: {status}
            </option>

          ))}

        </select>


        {/* BUSCAR */}

        <button
          type="submit"
          className="search-reservations-button"
        >
          Buscar
        </button>


      </form>


      {/* =================================================
          CANTIDAD DE RESULTADOS
          ================================================= */}

      {(error || spaceError) && <p role="alert">{error || spaceError}</p>}
      {loading && <p role="status">Buscando reservas…</p>}
      <p className="search-reservations-count">

        {filteredReservations.length}
        {' '}
        {filteredReservations.length === 1
          ? 'reserva encontrada'
          : 'reservas encontradas'
        }

        {activeSearch.trim() !== '' && (

          <>
            {' '}
            para «{activeSearch}»
          </>

        )}

      </p>


      {/* =================================================
          TABLA
          ================================================= */}

      <div className="search-reservations-card">


        <div className="search-table-responsive">

          <table className="search-reservations-table">


            <thead>

              <tr>

                <th>
                  CÓDIGO
                </th>

                <th>
                  USUARIO
                </th>

                <th>
                  ESPACIO
                </th>

                <th>
                  FECHA Y BLOQUE
                </th>

                <th>
                  ESTADO
                </th>

                <th>
                </th>

              </tr>

            </thead>


            <tbody>


              {filteredReservations.length > 0 ? (

                filteredReservations.map(
                  reservation => (

                    <tr key={reservation.reservationCode}>


                      {/* CÓDIGO */}

                      <td className="search-code">

                        {reservation.reservationCode}

                      </td>


                      {/* USUARIO */}

                      <td>

                        {reservation.student}

                      </td>


                      {/* ESPACIO */}

                      <td>

                        {reservation.space.name}

                      </td>


                      {/* FECHA */}

                      <td>

                        {reservation.date}
                        {' · '}
                        {reservation.startTime}

                      </td>


                      {/* ESTADO */}

                      <td>

                        <span
                          className={
                            `search-status ${getStatusClass(
                              reservation.status
                            )}`
                          }
                        >
                          {reservation.status}
                        </span>

                      </td>


                      {/* DETALLE */}

                      <td className="search-detail-cell">

                        <button
                          type="button"
                          className="search-detail-button"
                        >
                          Detalle
                        </button>

                      </td>


                    </tr>

                  )
                )

              ) : (

                <tr>

                  <td
                    colSpan="6"
                    className="search-empty"
                  >

                    No se encontraron reservas
                    con los criterios seleccionados.

                  </td>

                </tr>

              )}


            </tbody>


          </table>

        </div>

      </div>


    </div>

  );

}


export default BusquedaReservasPage;