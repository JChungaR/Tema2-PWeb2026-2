// src/pages/reservas/DetalleReserva.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import './DetalleReserva.css';
import { ModalCancelarReserva } from './ModalReserva.jsx';
import {
    reservasApi,
    claseBadge,
    etiquetaEstado,
    formatearFecha,
    formatearFechaHora,
    formatearRangoHoras
} from './reservasApi.js';

const TITULOS_HISTORIAL = {
    creacion: 'Reserva creada',
    cancelacion: 'Reserva cancelada',
    validacion: 'Reserva validada',
    llegada: 'Registro de llegada',
    actualizacion: 'Reserva actualizada'
};

const descargarCalendario = (reserva) => {
    if (!reserva?.fecha || !reserva?.hora_inicio || !reserva?.hora_fin) return;

    const inicio = `${reserva.fecha.replace(/-/g, '')}T${reserva.hora_inicio.replace(':', '')}00`;
    const fin = `${reserva.fecha.replace(/-/g, '')}T${reserva.hora_fin.replace(':', '')}00`;

    const contenido = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Enterprise Espacios//Reservas//ES',
        'BEGIN:VEVENT',
        `UID:${reserva.codigo}@ulima.edu.pe`,
        `DTSTART:${inicio}`,
        `DTEND:${fin}`,
        `SUMMARY:Reserva ${reserva.codigo} - ${reserva.titulo}`,
        `DESCRIPTION:${String(reserva.motivo || '').replace(/\n/g, ' ')}`,
        `LOCATION:${reserva.ubicacion || ''}`,
        'END:VEVENT',
        'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([contenido], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');

    enlace.href = url;
    enlace.download = `${reserva.codigo}.ics`;
    document.body.appendChild(enlace);
    enlace.click();
    document.body.removeChild(enlace);
    URL.revokeObjectURL(url);
};

export function DetalleReserva() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [detalle, setDetalle] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [aviso, setAviso] = useState('');
    const [version, setVersion] = useState(0);

    const [showModalCancelar, setShowModalCancelar] = useState(false);
    const [cancelando, setCancelando] = useState(false);
    const [errorCancelacion, setErrorCancelacion] = useState('');

    useEffect(() => {
        if (!id) {
            setCargando(false);
            setError('No se indicó la reserva a consultar.');
            return undefined;
        }

        let activo = true;

        setCargando(true);
        setError('');

        reservasApi
            .detalle(id)
            .then((datos) => {
                if (activo) setDetalle(datos);
            })
            .catch((fallo) => {
                if (activo) {
                    setDetalle(null);
                    setError(fallo.message);
                }
            })
            .finally(() => {
                if (activo) setCargando(false);
            });

        return () => {
            activo = false;
        };
    }, [id, version]);

    const handleVolver = () => navigate('/estudiante/mis-reservas');

    const handleConfirmarCancelacion = async (motivo) => {
        setCancelando(true);
        setErrorCancelacion('');

        try {
            await reservasApi.cancelar(id, motivo);
            setShowModalCancelar(false);
            setAviso('La reserva fue cancelada correctamente.');
            setVersion((valor) => valor + 1);
        } catch (fallo) {
            setErrorCancelacion(fallo.message);
        } finally {
            setCancelando(false);
        }
    };

    if (cargando) {
        return (
            <div className="container py-5 text-center" role="status" aria-live="polite">
                <div className="spinner-border text-success mb-3" />
                <p className="text-secondary mb-0">Cargando el detalle de la reserva…</p>
            </div>
        );
    }

    if (error || !detalle) {
        return (
            <div className="container py-4">
                <div className="alert alert-danger" role="alert">
                    <strong className="d-block mb-1">No se pudo mostrar la reserva.</strong>
                    <span>{error || 'Reserva no encontrada.'}</span>
                </div>
                <button type="button" className="btn btn-outline-verde" onClick={handleVolver}>
                    Volver a mis reservas
                </button>
            </div>
        );
    }

    const capacidadInvitados = detalle.espacio?.aforo
        ? Math.max(0, detalle.espacio.aforo - 1)
        : detalle.invitados_count;

    const historial = Array.isArray(detalle.historial) ? detalle.historial : [];

    const registros = [
        ...historial.map((item) => ({
            titulo: TITULOS_HISTORIAL[item.accion] || item.accion,
            detalle: [
                formatearFechaHora(item.fecha_hora),
                item.usuario,
                item.descripcion
            ].filter(Boolean).join(' · '),
            completado: true
        }))
    ];

    if (!['atendida', 'inasistencia', 'cancelada'].includes(detalle.estado)) {
        registros.push({
            titulo: 'Registro de llegada',
            detalle: 'Pendiente · se registra al llegar al espacio',
            completado: false
        });
    }

    return (
        <div className="container py-4 detalle-reserva-page">
            <nav className="mb-3" aria-label="breadcrumb">
                <ol className="breadcrumb mb-0">
                    <li className="breadcrumb-item">
                        <button
                            type="button"
                            className="btn btn-link p-0 text-decoration-none text-secondary"
                            onClick={handleVolver}
                        >
                            Mis reservas
                        </button>
                    </li>
                    <li className="breadcrumb-item active text-dark fw-medium" aria-current="page">
                        {detalle.codigo}
                    </li>
                </ol>
            </nav>

            {aviso && (
                <div className="alert alert-success alert-dismissible d-flex justify-content-between align-items-center" role="status">
                    <span>{aviso}</span>
                    <button
                        type="button"
                        className="btn-close"
                        aria-label="Cerrar"
                        onClick={() => setAviso('')}
                    />
                </div>
            )}

            <div className="d-flex flex-column flex-lg-row justify-content-between align-items-start align-items-lg-center mb-4 gap-3">
                <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                        <h1 className="h2 fw-bold text-dark mb-0">{detalle.codigo}</h1>
                        <span className={`badge ${claseBadge(detalle.estado)} px-2 py-1 border-0 rounded-1 fw-medium`}>
                            {etiquetaEstado(detalle.estado)}
                        </span>
                    </div>
                    <p className="text-secondary mb-0 small">
                        Registrada el {formatearFechaHora(detalle.fecha_creacion)}
                    </p>
                </div>

                <div className="d-flex gap-2 w-100 w-lg-auto justify-content-start justify-content-lg-end">
                    <button
                        type="button"
                        className="btn btn-outline-verde fw-semibold px-3 py-2"
                        onClick={() => descargarCalendario(detalle)}
                    >
                        Agregar a mi calendario
                    </button>
                    {detalle.permitir_cancelar && (
                        <button
                            type="button"
                            className="btn btn-outline-cancelar fw-semibold px-3 py-2"
                            onClick={() => {
                                setErrorCancelacion('');
                                setShowModalCancelar(true);
                            }}
                        >
                            Cancelar reserva
                        </button>
                    )}
                </div>
            </div>

            <div className="row g-4">
                <div className="col-12 col-lg-8 d-flex flex-column gap-4">
                    <div className="card detalle-card border-0 p-4">
                        <h2 className="h5 section-title mb-4">Datos de la reserva</h2>
                        <div className="row g-4">
                            <div className="col-12 col-md-6">
                                <span className="field-label">ESPACIO</span>
                                <div className="field-value">{detalle.titulo}</div>
                            </div>
                            <div className="col-12 col-md-6">
                                <span className="field-label">UBICACIÓN</span>
                                <div className="field-value">{detalle.ubicacion || '—'}</div>
                            </div>
                            <div className="col-12 col-md-6">
                                <span className="field-label">FECHA</span>
                                <div className="field-value">{formatearFecha(detalle.fecha)}</div>
                            </div>
                            <div className="col-12 col-md-6">
                                <span className="field-label">BLOQUE</span>
                                <div className="field-value">
                                    {formatearRangoHoras(detalle.hora_inicio, detalle.hora_fin)}
                                </div>
                            </div>
                            <div className="col-12 col-md-6">
                                <span className="field-label">ASISTENTES</span>
                                <div className="field-value">{detalle.cantidad_asistentes}</div>
                            </div>
                            <div className="col-12 col-md-6">
                                <span className="field-label">CÓDIGO DE RESERVA</span>
                                <div className="field-value">{detalle.codigo}</div>
                            </div>
                            <div className="col-12">
                                <span className="field-label">MOTIVO</span>
                                <div className="field-value">{detalle.motivo}</div>
                            </div>
                        </div>
                    </div>

                    <div className="card detalle-card border-0 p-4">
                        <h2 className="h5 section-title mb-3">
                            Invitados · {detalle.invitados_count} de {capacidadInvitados}
                        </h2>

                        {detalle.invitados_count === 0 ? (
                            <p className="text-secondary small mb-0">
                                No registraste invitados para esta reserva.
                            </p>
                        ) : (
                            <div className="invitados-list">
                                {detalle.invitados.map((invitado) => (
                                    <div
                                        key={invitado.id_usuario}
                                        className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center py-2 border-bottom-item"
                                    >
                                        <span className="fw-medium text-dark mb-1 mb-sm-0">
                                            {invitado.nombre}
                                        </span>
                                        <span className="text-secondary small">
                                            {invitado.correo}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <div className="col-12 col-lg-4">
                    <div className="card detalle-card border-0 p-4">
                        <h2 className="h5 section-title mb-4">Trazabilidad</h2>

                        <div className="timeline">
                            {registros.map((item, indice) => (
                                <div key={`${item.titulo}-${indice}`} className="timeline-item">
                                    <div className={`timeline-dot ${item.completado ? 'completed' : 'pending'}`} />
                                    <div className="timeline-content">
                                        <div className={`fw-bold small ${item.completado ? 'text-dark' : 'text-secondary'}`}>
                                            {item.titulo}
                                        </div>
                                        <div className="text-secondary timeline-subtext">
                                            {item.detalle}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {detalle.permitir_cancelar && (
                            <div className="cancel-notice-box p-3 mt-3 rounded-2">
                                <p className="mb-0 small text-secondary">
                                    Puedes cancelar hasta {detalle.ventana_cancelacion_horas} horas antes del inicio.
                                    {detalle.horas_para_inicio !== null && ` Faltan ${detalle.horas_para_inicio} h.`}
                                </p>
                            </div>
                        )}

                        {!detalle.permitir_cancelar && detalle.estado === 'confirmada' && (
                            <div className="cancel-notice-box p-3 mt-3 rounded-2">
                                <p className="mb-0 small text-secondary">
                                    La ventana de cancelación ({detalle.ventana_cancelacion_horas} h antes del inicio) ya venció.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <ModalCancelarReserva
                show={showModalCancelar}
                reserva={detalle}
                onClose={() => {
                    setShowModalCancelar(false);
                    setErrorCancelacion('');
                }}
                onConfirm={handleConfirmarCancelacion}
                enviando={cancelando}
                error={errorCancelacion}
            />
        </div>
    );
}

export default DetalleReserva;
