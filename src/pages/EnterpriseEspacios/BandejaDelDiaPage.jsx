// src/pages/EnterpriseEspacios/BandejaDelDiaPage.jsx

import React, { useEffect, useState } from 'react';

import { cancelarReserva, fechaDeLima, listarReservas, registrarInasistencia } from './enterpriseOperacionApi';

import DailySummary from '../../partials/DailySummary';
import ReservationRow from '../../partials/ReservationRow';
import CancellationModal from '../../partials/CancellationModal';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMoon } from '@fortawesome/free-solid-svg-icons';

import './BandejaDelDiaPage.css';


function BandejaDelDiaPage() {
  const today = fechaDeLima();
  const selectedDate = new URLSearchParams(window.location.search).get('fecha') || today;
  const day = /^\d{4}-\d{2}-\d{2}$/.test(selectedDate) && Number.isFinite(Date.parse(selectedDate))
    && new Date(selectedDate).toISOString().slice(0, 10) === selectedDate ? selectedDate : today;
  const dateLabel = new Intl.DateTimeFormat('es-PE', {
    timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  }).format(new Date(day));
  const dayLink = (offset) => {
    const date = new Date(day);
    date.setUTCDate(date.getUTCDate() + offset);
    return `/enterprise/bandeja?fecha=${date.toISOString().slice(0, 10)}`;
  };

  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [reservationToCancel, setReservationToCancel] = useState(null);
  const [cancellationReason, setCancellationReason] = useState('');
  const [cancellationDetail, setCancellationDetail] = useState('');

  useEffect(() => {
    let active = true;
    listarReservas({ fecha: day })
      .then((items) => { if (active) setReservations(items); })
      .catch((failure) => { if (active) setError(failure.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [day]);

  const waitingForTolerance = reservations.some((item) => item.status === 'Confirmada' && !item.canMarkNoShow);
  useEffect(() => {
    if (day !== today || busy || !waitingForTolerance) return;
    let active = true;
    const interval = setInterval(() => {
      listarReservas({ fecha: day })
        .then((items) => { if (active) setReservations(items); })
        .catch((failure) => { if (active) setError(failure.message); });
    }, 15000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [day, today, busy, waitingForTolerance]);

  const updateReservation = async (operation) => {
    if (busy) return false;
    setError('');
    setBusy(true);
    try {
      const updated = await operation();
      setReservations((items) => items.map((item) => item.id === updated.id ? updated : item));
      return true;
    } catch (failure) {
      setError(failure.message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const markNoShow = (id) => updateReservation(() => registrarInasistencia(id));

  // =========================
  // ABRIR MODAL
  // =========================

  const openCancellationModal = (reservationId) => {

    const reservation =
      reservations.find(
        reservation =>
          reservation.id === reservationId
      );

    setReservationToCancel(reservation);

    setCancellationReason('');

    setCancellationDetail('');
  };


  // =========================
  // CERRAR MODAL
  // =========================

  const closeCancellationModal = () => {

    setReservationToCancel(null);

    setCancellationReason('');

    setCancellationDetail('');
  };


  // =========================
  // CONFIRMAR CANCELACIÓN
  // =========================

  const confirmCancellation = async () => {
    if (!reservationToCancel || !cancellationReason.trim()) return;
    const saved = await updateReservation(() =>
      cancelarReserva(reservationToCancel.id, cancellationReason, cancellationDetail));
    if (saved) closeCancellationModal();
  };

  // =========================
  // AGRUPAR POR ESPACIO
  // =========================

  const groupedReservations =
    reservations.reduce(
      (groups, reservation) => {

        const spaceCode =
          reservation.space.code;

        if (!groups[spaceCode]) {

          groups[spaceCode] = {
            space: reservation.space,
            reservations: []
          };
        }

        groups[spaceCode]
          .reservations
          .push(reservation);

        return groups;
      },
      {}
    );


  return (

    <div className="daily-operations">


      {/* =====================
          CABECERA
          ===================== */}

      <div className="daily-header">

        <div>

          <h1 className="daily-title">
            Bandeja del día
          </h1>

          <p className="daily-date">

            {dateLabel}{!loading && ` · ${reservations.length} reservas`}

          </p>

        </div>


        {/* =====================
            ACCIONES DE FECHA
            ===================== */}

        <div className="daily-actions">

          <div className="date-navigation">

            <a
              href={dayLink(-1)}
              className="btn-date-arrow"
            >
              ‹
            </a>

            <a
              href="/enterprise/bandeja"
              className="btn-today"
            >
              Hoy
            </a>

            <a
              href={dayLink(1)}
              className="btn-date-arrow"
            >
              ›
            </a>

          </div>


          {/* En 5.2 no aparece Buscar reserva */}

          {(

            <a
              href="/enterprise/reservas/buscar"
              className="btn-search-reservation"
            >
              Buscar reserva
            </a>

          )}

        </div>

      </div>


      {/* =====================
          5.2 SIN RESERVAS
          ===================== */}

      {error && <p role="alert">{error}</p>}
      {loading ? <p role="status">Cargando reservas…</p> : !error && reservations.length === 0 ? (

        <div className="empty-day-card">

          <div className="empty-day-icon">

            <FontAwesomeIcon icon={faMoon} />

          </div>


          <h2 className="empty-day-title">
            No hay reservas para esta fecha
          </h2>


          <p className="empty-day-text">

            Puedes revisar la próxima jornada o registrar un bloqueo por mantenimiento.

          </p>


          <div className="empty-day-actions">

            <a
              href={dayLink(1)}
              className="empty-day-primary"
            >
              Ver el día siguiente
            </a>

            <a
              href="/enterprise/bloqueos"
              className="empty-day-secondary"
            >
              Nuevo bloqueo
            </a>

          </div>

        </div>

      ) : (

        <>

          {/* =====================
              5.1 RESUMEN
              ===================== */}

          <DailySummary
            reservations={reservations}
          />


          {/* =====================
              5.1 ESPACIOS
              ===================== */}

          {Object.values(groupedReservations)
            .map((group) => (

              <section
                key={group.space.code}
                className="space-card"
              >

                <div className="space-header">

                  <h2 className="space-title">
                    {group.space.name}
                  </h2>

                  <span className="space-description">

                    {group.reservations.length}{' '}

                    {group.reservations.length === 1
                      ? 'reserva'
                      : 'reservas'}

                    {' · '}

                    {group.space.location}

                  </span>

                </div>


                <div className="table-responsive">

                  <table className="operation-table">

                    <thead>

                      <tr>
                        <th>BLOQUE</th>
                        <th>ESTUDIANTE</th>
                        <th>MOTIVO</th>
                        <th>ASIST.</th>
                        <th>ESTADO</th>
                        <th>ACCIONES</th>
                      </tr>

                    </thead>


                    <tbody>

                      {[...group.reservations]

                        .sort((a, b) =>
                          a.startTime.localeCompare(
                            b.startTime
                          )
                        )

                        .map((reservation) => (

                          <ReservationRow

                            key={reservation.id}

                            reservation={
                              reservation
                            }

                            busy={busy}

                            onMarkNoShow={
                              markNoShow
                            }

                            onCancel={
                              openCancellationModal
                            }

                          />

                        ))}

                    </tbody>

                  </table>

                </div>

              </section>

            ))}


          {/* =====================
              MODAL
              ===================== */}

          <CancellationModal

            reservation={
              reservationToCancel
            }

            date={reservationToCancel?.date}
            error={error}
            busy={busy}

            reason={
              cancellationReason
            }

            detail={
              cancellationDetail
            }

            onReasonChange={
              setCancellationReason
            }

            onDetailChange={
              setCancellationDetail
            }

            onConfirm={
              confirmCancellation
            }

            onClose={
              closeCancellationModal
            }

          />

        </>

      )}

    </div>

  );
}


export default BandejaDelDiaPage;
