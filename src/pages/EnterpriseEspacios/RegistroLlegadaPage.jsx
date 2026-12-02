// src/pages/EnterpriseEspacios/RegistroLlegadaPage.jsx

import React, { useEffect, useState } from 'react';

import { cancelarReserva, obtenerReserva, registrarInasistencia, registrarLlegada } from './enterpriseOperacionApi';
import CancellationModal from '../../partials/CancellationModal';

import './RegistroLlegadaPage.css';


function RegistroLlegadaPage() {

  const id = new URLSearchParams(window.location.search).get('reserva');
  const [reservation, setReservation] = useState(null);
  const [expanded, setExpanded] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [reservationToCancel, setReservationToCancel] = useState(null);
  const [cancellationReason, setCancellationReason] = useState('');
  const [cancellationDetail, setCancellationDetail] = useState('');

  useEffect(() => {
    if (!id) return;
    let active = true;
    obtenerReserva(id)
      .then((item) => { if (active) setReservation(item); })
      .catch((failure) => { if (active) setError(failure.message); });
    return () => { active = false; };
  }, [id]);

  useEffect(() => {
    if (!id || busy || reservation?.status !== 'Confirmada' || reservation.canMarkNoShow) return;
    let active = true;
    const interval = setInterval(() => {
      obtenerReserva(id)
        .then((item) => { if (active) setReservation(item); })
        .catch((failure) => { if (active) setError(failure.message); });
    }, 15000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [id, busy, reservation?.status, reservation?.canMarkNoShow]);

  const updateReservation = async (operation, successMessage) => {
    if (busy) return false;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const updated = await operation();
      setReservation(updated);
      setMessage(successMessage(updated));
      return true;
    } catch (failure) {
      setError(failure.message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const registerArrival = () => updateReservation(
    () => registrarLlegada(reservation.id),
    (updated) => `Llegada registrada a las ${updated.arrivalTime}.`
  );

  const markNoShow = () => updateReservation(
    () => registrarInasistencia(reservation.id),
    (updated) => `Inasistencia registrada para ${updated.reservationCode}.`
  );

  const closeCancellationModal = () => {
    setReservationToCancel(null);
    setCancellationReason('');
    setCancellationDetail('');
  };

  const confirmCancellation = async () => {
    if (!reservationToCancel || !cancellationReason.trim()) return;
    const saved = await updateReservation(
      () => cancelarReserva(reservation.id, cancellationReason, cancellationDetail),
      (updated) => `Reserva ${updated.reservationCode} cancelada.`
    );
    if (saved) closeCancellationModal();
  };

  if (!reservation) {
    return (
      <div className="registro-llegada-page">
        <h1 className="registro-llegada-title">Registro de llegada</h1>
        <p role={error ? 'alert' : 'status'}>
          {error || (id ? 'Cargando reserva…' : 'Selecciona una reserva desde la bandeja del día.')}
        </p>
        <a href="/enterprise/bandeja">Volver a la bandeja</a>
      </div>
    );
  }

  // =========================
  // RENDER
  // =========================

  return (

    <div className="registro-llegada-page">


      {/* =========================
          TÍTULO
          ========================= */}

      <h1 className="registro-llegada-title">
        Bandeja del día · {reservation.date}
      </h1>


      {/* =========================
          MENSAJE
          ========================= */}

      {error && <p role="alert">{error}</p>}
      {message && (

        <div className="registro-success-message">

          <span className="registro-success-icon">
            ✓
          </span>

          <span>
            {message}
          </span>

        </div>

      )}


      {/* =========================
          TARJETA PRINCIPAL
          ========================= */}

      <section className="registro-reservas-card">


        {reservation.canMarkNoShow ? (
        <div className="registro-reserva registro-reserva-late">


          <div className="registro-late-info">


            <strong className="registro-late-title">

              {reservation.student}

              {' · '}

              {reservation.startTime}
              –
              {reservation.endTime}

              {' · '}

              {reservation.reservationCode}

            </strong>


            <p className="registro-late-meta">

              {reservation.studentCode}

              {' · '}

              {reservation.email}

              {' · '}

              {reservation.accumulatedNoShows}
              {' '}
              inasistencias acumuladas

            </p>


            <p className="registro-late-reason">

              Motivo: {reservation.reason}

              {' · '}

              {reservation.attendees}
              {' '}
              asistentes

            </p>


            {reservation.arrivalTime && (

              <p className="registro-late-reason">

                Llegada registrada:
                {' '}
                {reservation.arrivalTime}

              </p>

            )}

          </div>


          {/* =========================
              ACCIONES
              ========================= */}

          <aside
            className="
              registro-actions-panel
              registro-actions-panel-late
            "
          >


            <div
              className="
                registro-tolerance-card
                registro-tolerance-expired
              "
            >

              <span className="registro-tolerance-label">
                TOLERANCIA VENCIDA
              </span>

              <strong className="registro-tolerance-time">

                +{reservation.minutesPastStart} min

              </strong>

            </div>


            {/* LLEGADA TARDÍA */}

            <button

              type="button"

              className={
                reservation.canRegisterArrival
                  ? 'registro-btn registro-btn-late'
                  : 'registro-btn registro-btn-disabled'
              }

              disabled={
                busy || !reservation.canRegisterArrival
              }

              onClick={registerArrival}

            >

              {reservation.status === 'Atendida'
                ? 'Llegada registrada'
                : 'Registrar llegada tardía'
              }

            </button>


            {/* INASISTENCIA */}

            <button

              type="button"

              className={
                reservation.canMarkNoShow
                  ? 'registro-btn registro-btn-no-show'
                  : 'registro-btn registro-btn-disabled'
              }

              disabled={
                busy || !reservation.canMarkNoShow
              }

              onClick={markNoShow}

            >

              {reservation.status === 'Inasistencia'
                ? 'Inasistencia registrada'
                : 'Marcar inasistencia'
              }

            </button>


            <button
              type="button"
              className="registro-btn registro-btn-cancel"
              onClick={() => setReservationToCancel(reservation)}
              disabled={busy || !reservation.canCancel}
            >
              Cancelar la reserva
            </button>

          </aside>

        </div>
        ) : (
        <div className="registro-reserva">


          {/* CABECERA */}

          <div className="registro-reserva-header">

            <div className="registro-bloque">

              {reservation.startTime}
              –
              {reservation.endTime}

            </div>


            <div className="registro-estudiante">
              {reservation.student}
            </div>


            <div className="registro-asistentes">

              {reservation.attendees}
              {' '}
              asistentes

            </div>


            <div className="registro-estado">
              {reservation.status}
            </div>


            <div
              className="registro-collapse-icon"
              onClick={() =>
                setExpanded(!expanded)
              }
              role="button"
              tabIndex="0"
            >

              {expanded ? '▲' : '▼'}

            </div>

          </div>


          {/* =========================
              CUERPO EXPANDIDO
              ========================= */}

          {expanded && (

            <div className="registro-reserva-body">


              {/* =========================
                  INFORMACIÓN
                  ========================= */}

              <div className="registro-info-section">


                <div className="registro-info-grid">


                  {/* COLUMNA IZQUIERDA */}

                  <div className="registro-info-column">


                    <div className="registro-info-item">

                      <span className="registro-label">
                        RESERVA
                      </span>

                      <strong>
                        {reservation.reservationCode}
                      </strong>

                    </div>


                    <div className="registro-info-item">

                      <span className="registro-label">
                        CORREO
                      </span>

                      <span>
                        {reservation.email}
                      </span>

                    </div>


                    <div className="registro-info-item">

                      <span className="registro-label">
                        MOTIVO
                      </span>

                      <span>
                        {reservation.reason}
                      </span>

                    </div>


                    <div className="registro-info-item">

                      <span className="registro-label">
                        INVITADOS
                      </span>

                      <span>

                        {reservation.guests?.length > 0
                          ? reservation.guests.join(' · ')
                          : 'Sin invitados'
                        }

                      </span>

                    </div>

                  </div>


                  {/* COLUMNA CENTRAL */}

                  <div className="registro-info-column">


                    <div className="registro-info-item">

                      <span className="registro-label">
                        CÓDIGO DE ESTUDIANTE
                      </span>

                      <strong>
                        {reservation.studentCode}
                      </strong>

                    </div>


                    <div className="registro-info-item">

                      <span className="registro-label">
                        INASISTENCIAS ACUMULADAS
                      </span>

                      <strong>
                        {reservation.accumulatedNoShows}
                      </strong>

                    </div>


                    {reservation.arrivalTime && (

                      <div className="registro-info-item">

                        <span className="registro-label">
                          HORA DE LLEGADA
                        </span>

                        <strong>
                          {reservation.arrivalTime}
                        </strong>

                      </div>

                    )}

                  </div>

                </div>

              </div>


              {/* =========================
                  PANEL DERECHO
                  ========================= */}

              <aside className="registro-actions-panel">


                {reservation.status === 'Confirmada' && <div className="registro-tolerance-card">

                  <span className="registro-tolerance-label">
                    TOLERANCIA
                  </span>

                  <strong className="registro-tolerance-time">

                    {reservation.canMarkNoShow ? 'Tolerancia vencida' : `Faltan ${reservation.minutesRemaining} min`}

                  </strong>

                  <span className="registro-tolerance-description">

                    Podrás marcar la inasistencia
                    a las {reservation.noShowAvailableAt}.

                  </span>

                </div>}


                {/* REGISTRAR LLEGADA */}

                <button

                  type="button"

                  className={
                    reservation.canRegisterArrival
                      ? `registro-btn ${reservation.canMarkNoShow ? 'registro-btn-late' : 'registro-btn-primary'}`
                      : 'registro-btn registro-btn-disabled'
                  }

                  disabled={
                    busy || !reservation.canRegisterArrival
                  }

                  onClick={registerArrival}

                >

                  {reservation.status === 'Atendida'
                    ? 'Llegada registrada'
                    : reservation.canMarkNoShow ? 'Registrar llegada tardía' : 'Registrar llegada'
                  }

                </button>


                {/* INASISTENCIA */}

                <button
                  type="button"
                  className={reservation.canMarkNoShow ? 'registro-btn registro-btn-no-show' : 'registro-btn registro-btn-disabled'}
                  disabled={busy || !reservation.canMarkNoShow}
                  onClick={markNoShow}
                >
                  Marcar inasistencia
                </button>


                {/* CANCELAR */}

                <button

                  type="button"

                  className={
                    reservation.canCancel
                      ? 'registro-btn registro-btn-cancel'
                      : 'registro-btn registro-btn-disabled'
                  }

                  disabled={
                    busy || !reservation.canCancel
                  }

                  onClick={() => setReservationToCancel(reservation)}

                >
                  Cancelar la reserva
                </button>


              </aside>

            </div>

          )}

        </div>


        )}

      </section>


      {/* =========================
          MODAL CANCELACIÓN
          ========================= */}

      <CancellationModal

        reservation={
          reservationToCancel
        }

        date={reservation.date}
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


    </div>

  );

}


export default RegistroLlegadaPage;
