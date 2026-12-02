// src/pages/EnterpriseEspacios/BloqueosPage.jsx

import React, { useEffect, useState } from 'react';

import { fechaDeLima, listarEspacios, previsualizarBloqueo, registrarBloqueo } from './enterpriseOperacionApi';
import './BloqueosPage.css';


function BloqueosPage() {

  const today = fechaDeLima();
  const [spaces, setSpaces] = useState([]);
  const [space, setSpace] = useState('');
  const [fromDate, setFromDate] = useState(today);
  const [toDate, setToDate] = useState(today);
  const [reason, setReason] = useState('');
  const [blockMode, setBlockMode] = useState('all');
  const [selectedBlocks, setSelectedBlocks] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [refresh, setRefresh] = useState(0);

  const showError = (failure) => {
    setMessage(failure.message);
    setMessageType('error');
  };

  useEffect(() => {
    let active = true;
    listarEspacios().then((items) => {
      if (!active) return;
      setSpaces(items);
      setSpace(items[0]?.codigo || '');
    }).catch((failure) => { if (active) showError(failure); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    setBlocks([]);
    setSelectedBlocks([]);
    if (!space || !fromDate || !toDate || fromDate > toDate) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    previsualizarBloqueo({ espacio: space, desde: fromDate, hasta: toDate })
      .then((items) => { if (active) setBlocks(items); })
      .catch((failure) => { if (active) showError(failure); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [space, fromDate, toDate, refresh]);

  const timeBlocks = [...new Set(blocks.filter((block) => block.estado !== 'bloqueado').map((block) => block.inicio))].sort();
  const calendarTimes = [...new Set(blocks.map((block) => block.inicio))].sort();
  const calendarDates = [...new Set(blocks.map((block) => block.fecha))];
  const datesByRow = [];
  for (let index = 0; index < calendarDates.length; index += 3) {
    datesByRow.push(calendarDates.slice(index, index + 3));
  }
  const isBlockSelected = (time) => blockMode === 'all' || selectedBlocks.includes(time);
  const affectedBlocks = blocks.filter((block) => block.estado !== 'bloqueado' && isBlockSelected(block.inicio));
  const affectedReservations = affectedBlocks.filter((block) => block.reserva).map((block) => ({
    ...block.reserva,
    date: block.fecha.split('-').reverse().join('/'),
    time: block.inicio,
  }));

  const selectAllDay = () => {
    setBlockMode('all');
    setMessage('');
  };

  const selectRange = () => {
    setBlockMode('range');
    setMessage('');
  };

  const toggleBlock = (time) => {
    setSelectedBlocks((selected) => selected.includes(time)
      ? selected.filter((item) => item !== time)
      : [...selected, time]);
    setMessage('');
  };

  const handleCancel = () => {
    setSpace(spaces[0]?.codigo || '');
    setFromDate(today);
    setToDate(today);
    setReason('');
    setSelectedBlocks([]);
    selectAllDay();
  };

  const handleBlock = async () => {
    if (saving || loading || !affectedBlocks.length) return;
    if (!reason.trim()) {
      showError(new Error('Indica el motivo del bloqueo.'));
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      const result = await registrarBloqueo({
        espacio: space, desde: fromDate, hasta: toDate, motivo: reason,
        horas: blockMode === 'all' ? null : selectedBlocks,
      });
      setMessage(`Bloqueo registrado. Reservas canceladas: ${result.canceladas}.`);
      setMessageType('success');
      setRefresh((current) => current + 1);
    } catch (failure) {
      showError(failure);
    } finally {
      setSaving(false);
    }
  };

  const renderCalendarCell = (block, date) => {
    if (!block) return <div key={date} className="calendar-cell">—</div>;
    if (block.estado === 'bloqueado') {
      return <div key={date} className="calendar-cell calendar-blocked">Bloqueado</div>;
    }
    if (!isBlockSelected(block.inicio)) {
      return <div key={date} className="calendar-cell calendar-available">{block.reserva ? 'Reservado' : 'Sin cambios'}</div>;
    }
    return (
      <div key={date} className={`calendar-cell ${block.reserva ? 'calendar-cancelled' : 'calendar-blocked'}`}>
        {block.reserva ? 'Se cancela' : 'Por bloquear'}
      </div>
    );
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (

    <div className="bloqueos-page">


      {/* =================================================
          TÍTULO
          ================================================= */}

      <h1 className="bloqueos-title">
        Nuevo bloqueo por mantenimiento
      </h1>


      {/* =================================================
          MENSAJE DE ESTADO
          ================================================= */}

      {message && (

        <div
          className={
            messageType === 'success'
              ? 'bloqueos-message bloqueos-message-success'
              : 'bloqueos-message bloqueos-message-error'
          }
        >
          {message}
        </div>

      )}


      {/* =================================================
          LAYOUT
          ================================================= */}

      <div className="bloqueos-layout">


        {/* =================================================
            COLUMNA IZQUIERDA
            ================================================= */}

        <section className="bloqueos-form-card">


          <h2 className="bloqueos-section-title">
            Datos del bloqueo
          </h2>


          {/* ===============================================
              ESPACIO
              =============================================== */}

          <div className="bloqueos-field">

            <label htmlFor="block-space">
              ESPACIO
            </label>


            <select

              id="block-space"

              value={space}
              disabled={saving}

              onChange={(event) => {

                setSpace(
                  event.target.value
                );

                setMessage('');

              }}

            >

              {!spaces.length && <option value="">Sin espacios asignados</option>}
              {spaces.map((item) => (
                <option key={item.codigo} value={item.codigo}>{item.nombre}</option>
              ))}

            </select>

          </div>


          {/* ===============================================
              FECHAS
              =============================================== */}

          <div className="bloqueos-date-grid">


            <div className="bloqueos-field">

              <label htmlFor="block-from">
                DESDE
              </label>


              <input

                id="block-from"

                type="date"
                disabled={saving}

                value={fromDate}

                onChange={(event) => {

                  setFromDate(
                    event.target.value
                  );

                  setMessage('');

                }}

              />

            </div>


            <div className="bloqueos-field">

              <label htmlFor="block-to">
                HASTA
              </label>


              <input

                id="block-to"

                type="date"
                disabled={saving}

                value={toDate}

                onChange={(event) => {

                  setToDate(
                    event.target.value
                  );

                  setMessage('');

                }}

              />

            </div>


          </div>


          {/* ===============================================
              BLOQUES AFECTADOS
              =============================================== */}

          <div className="bloqueos-field">


            <label>
              BLOQUES AFECTADOS
            </label>


            {/* MODO */}

            <div className="bloqueos-mode-buttons">


              <button

                type="button"

                className={
                  blockMode === 'all'
                    ? 'bloqueos-mode-btn active'
                    : 'bloqueos-mode-btn'
                }

                onClick={
                  selectAllDay
                }

              >
                Todo el día
              </button>


              <button

                type="button"

                className={
                  blockMode === 'range'
                    ? 'bloqueos-mode-btn active'
                    : 'bloqueos-mode-btn'
                }

                onClick={
                  selectRange
                }

              >
                Rango horario
              </button>


            </div>


            {/* =============================================
                HORARIOS
                ============================================= */}

            <div className="bloqueos-time-list">


              {timeBlocks.map(
                (time) => (

                  <button

                    type="button"

                    key={time}

                    className={
                      isBlockSelected(time)
                        ? 'bloqueos-time-chip selected'
                        : 'bloqueos-time-chip'
                    }

                    disabled={
                      blockMode === 'all' || saving
                    }

                    onClick={() =>
                      toggleBlock(time)
                    }

                  >
                    {time}
                  </button>

                )
              )}


            </div>

          </div>


          {/* ===============================================
              MOTIVO
              =============================================== */}

          <div
            className="
              bloqueos-field
              bloqueos-reason-field
            "
          >

            <label htmlFor="block-reason">
              MOTIVO
            </label>


            <textarea

              id="block-reason"
              maxLength={500}
              disabled={saving}

              value={reason}

              onChange={(event) => {

                setReason(
                  event.target.value
                );

                setMessage('');

              }}

            />

          </div>


          {/* ===============================================
              ACCIONES
              =============================================== */}

          <div className="bloqueos-form-actions">


            <button

              type="button"

              className="bloqueos-btn-cancel"

              onClick={handleCancel}
              disabled={saving}

            >
              Cancelar
            </button>


            <button

              type="button"

              className="bloqueos-btn-primary"

              onClick={handleBlock}
              disabled={loading || saving || !affectedBlocks.length}

            >
              {saving ? 'Registrando…' : 'Registrar bloqueo'}
            </button>


          </div>


        </section>


        {/* =================================================
            COLUMNA DERECHA
            ================================================= */}

        <div className="bloqueos-side-column">


          {/* ===============================================
              VISTA PREVIA
              =============================================== */}

          <section className="bloqueos-preview-card">


            <h2 className="bloqueos-section-title">
              Vista previa sobre el calendario
            </h2>


            {loading && <p role="status">Cargando turnos…</p>}
            {!loading && !blocks.length && <p>No hay turnos registrados para la selección.</p>}
            {datesByRow.map((dates) => (
              <div key={dates[0]} className="bloqueos-calendar">
                <div className="calendar-header">
                  <div className="calendar-empty" />
                  {dates.map((date) => (
                    <div key={date}>
                      {new Intl.DateTimeFormat('es-PE', {
                        weekday: 'short', day: 'numeric', month: 'numeric', timeZone: 'UTC'
                      }).format(new Date(date))}
                    </div>
                  ))}
                </div>
                {calendarTimes.map((time) => (
                  <div key={time} className="calendar-row">
                    <div className="calendar-time">{time}</div>
                    {dates.map((date) => renderCalendarCell(
                      blocks.find((block) => block.fecha === date && block.inicio === time), date
                    ))}
                  </div>
                ))}
              </div>
            ))}

          </section>


          {/* ===============================================
              RESERVAS AFECTADAS
              =============================================== */}

          <section className="bloqueos-affected-card">


            <h2 className="bloqueos-affected-title">

              {affectedReservations.length}
              {' '}
              reservas se cancelarán

            </h2>


            <div className="bloqueos-reservation-list">


              {affectedReservations.map(
                (reservation) => (

                  <div

                    key={
                      reservation.code
                    }

                    className="bloqueos-reservation-row"

                  >


                    <div className="bloqueos-reservation-info">

                      <strong>
                        {reservation.code}
                      </strong>

                      <span>
                        {' · '}
                        {reservation.student}
                      </span>

                    </div>


                    <div className="bloqueos-reservation-date">

                      {reservation.date}
                      {' '}
                      {reservation.time}

                    </div>


                  </div>

                )
              )}


            </div>


            {/* =============================================
                AVISO
                ============================================= */}

            <div className="bloqueos-warning">

              El motivo se guardará en el historial de las reservas afectadas.
              Estas cancelaciones no generan inasistencias.

            </div>


          </section>


        </div>


      </div>


    </div>

  );

}


export default BloqueosPage;
