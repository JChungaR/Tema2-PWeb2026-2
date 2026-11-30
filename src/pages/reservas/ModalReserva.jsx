// src/pages/reservas/ModalReserva.jsx
import React, { useEffect, useMemo, useState } from 'react';
import './ModalReserva.css';
import {
    reservasApi,
    formatearFecha,
    formatearHora,
    hoyIso
} from './reservasApi.js';

const LIMITE_POR_DEFECTO = 8;

/**
 * Modal: Reservar bloque (datos reales de /api/v1).
 */
export function ModalReservarBloque({ show, onClose, onCreada, resumen }) {
    const [bloques, setBloques] = useState([]);
    const [cargando, setCargando] = useState(false);
    const [errorCarga, setErrorCarga] = useState('');

    const [idEspacio, setIdEspacio] = useState('');
    const [idBloque, setIdBloque] = useState('');
    const [motivo, setMotivo] = useState('');
    const [asistentes, setAsistentes] = useState(1);

    const [invitados, setInvitados] = useState([]);
    const [busqueda, setBusqueda] = useState('');
    const [resultados, setResultados] = useState([]);
    const [buscando, setBuscando] = useState(false);

    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState('');

    // Reinicio del formulario al abrir
    useEffect(() => {
        if (!show) return;

        setIdEspacio('');
        setIdBloque('');
        setMotivo('');
        setAsistentes(1);
        setInvitados([]);
        setBusqueda('');
        setResultados([]);
        setError('');
    }, [show]);

    // Carga de bloques disponibles
    useEffect(() => {
        if (!show) return undefined;

        let activo = true;

        setCargando(true);
        setErrorCarga('');

        reservasApi
            .bloquesDisponibles({ desde: hoyIso() })
            .then((datos) => {
                if (activo) setBloques(Array.isArray(datos) ? datos : []);
            })
            .catch((fallo) => {
                if (activo) setErrorCarga(fallo.message);
            })
            .finally(() => {
                if (activo) setCargando(false);
            });

        return () => {
            activo = false;
        };
    }, [show]);

    // Búsqueda de invitados (debounce)
    useEffect(() => {
        const texto = busqueda.trim();

        if (texto.length < 2) {
            setResultados([]);
            setBuscando(false);
            return undefined;
        }

        let activo = true;

        const temporizador = setTimeout(() => {
            setBuscando(true);

            reservasApi
                .buscarUsuarios(texto)
                .then((datos) => {
                    if (activo) setResultados(Array.isArray(datos) ? datos : []);
                })
                .catch(() => {
                    if (activo) setResultados([]);
                })
                .finally(() => {
                    if (activo) setBuscando(false);
                });
        }, 300);

        return () => {
            activo = false;
            clearTimeout(temporizador);
        };
    }, [busqueda]);

    const espacios = useMemo(() => {
        const mapa = new Map();

        bloques.forEach((bloque) => {
            if (bloque.Espacio) {
                mapa.set(bloque.Espacio.id_espacio, bloque.Espacio);
            }
        });

        return [...mapa.values()];
    }, [bloques]);

    const espacioSeleccionado = espacios.find(
        (espacio) => String(espacio.id_espacio) === String(idEspacio)
    );

    const bloquesDelEspacio = bloques.filter(
        (bloque) => String(bloque.id_espacio) === String(idEspacio)
    );

    if (!show) return null;

    const aforo = espacioSeleccionado?.aforo ?? null;
    const asistentesNumero = Number(asistentes);
    const motivoValido = motivo.trim().length >= 5;
    const asistentesValidos =
        Number.isInteger(asistentesNumero) &&
        asistentesNumero > 0 &&
        (!aforo || asistentesNumero <= aforo);
    const invitadosValidos = 1 + invitados.length <= asistentesNumero;
    const puedeEnviar = Boolean(idBloque) && motivoValido && asistentesValidos && invitadosValidos && !enviando;

    const limite = resumen?.limite_horas_semanales ?? LIMITE_POR_DEFECTO;
    const disponibles = resumen?.horas_disponibles_semana;

    const agregarInvitado = (usuario) => {
        if (invitados.some((item) => item.id_usuario === usuario.id_usuario)) {
            return;
        }

        setInvitados((actuales) => [...actuales, usuario]);
        setBusqueda('');
        setResultados([]);
    };

    const quitarInvitado = (idUsuario) => {
        setInvitados((actuales) =>
            actuales.filter((item) => item.id_usuario !== idUsuario)
        );
    };

    const handleSubmit = async (evento) => {
        evento.preventDefault();

        if (!puedeEnviar) return;

        setEnviando(true);
        setError('');

        try {
            const respuesta = await reservasApi.crear({
                id_bloque: Number(idBloque),
                motivo: motivo.trim(),
                cantidad_asistentes: asistentesNumero,
                invitados: invitados.map((invitado) => invitado.id_usuario)
            });

            onCreada?.(respuesta.reserva);
        } catch (fallo) {
            setError(fallo.message);
        } finally {
            setEnviando(false);
        }
    };

    return (
        <div className="modal-backdrop-custom d-flex align-items-center justify-content-center p-3">
            <form
                className="card modal-card border-0 shadow-lg w-100"
                onSubmit={handleSubmit}
                aria-label="Reservar bloque"
            >
                <div className="card-header bg-white border-0 pt-4 px-4 pb-0 d-flex justify-content-between align-items-center">
                    <h2 className="h5 fw-bold text-dark mb-0">Reservar bloque</h2>
                    <button
                        type="button"
                        className="btn-close-custom"
                        onClick={onClose}
                        aria-label="Cerrar"
                        disabled={enviando}
                    >
                        ✕
                    </button>
                </div>

                <div className="card-body p-4">
                    {error && (
                        <div className="alert alert-danger-custom mb-3 p-3 rounded-2" role="alert">
                            <strong className="d-block mb-1">No se pudo registrar la reserva.</strong>
                            <span>{error}</span>
                        </div>
                    )}

                    {errorCarga && (
                        <div className="alert alert-danger-custom mb-3 p-3 rounded-2" role="alert">
                            {errorCarga}
                        </div>
                    )}

                    {!cargando && !errorCarga && bloques.length === 0 && (
                        <div className="alert alert-warning-custom mb-3 p-3 rounded-2" role="alert">
                            No hay bloques disponibles por el momento. Intenta más tarde.
                        </div>
                    )}

                    <div className="row g-2 mb-3">
                        <div className="col-12 col-sm-6">
                            <label className="form-label-custom mb-1" htmlFor="reserva-espacio">
                                ESPACIO
                            </label>
                            <select
                                id="reserva-espacio"
                                className="form-select input-custom"
                                value={idEspacio}
                                onChange={(evento) => {
                                    setIdEspacio(evento.target.value);
                                    setIdBloque('');
                                }}
                                disabled={cargando || enviando}
                            >
                                <option value="">
                                    {cargando ? 'Cargando espacios…' : 'Selecciona un espacio'}
                                </option>
                                {espacios.map((espacio) => (
                                    <option key={espacio.id_espacio} value={espacio.id_espacio}>
                                        {espacio.nombre} ({espacio.codigo})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="col-12 col-sm-6">
                            <label className="form-label-custom mb-1" htmlFor="reserva-bloque">
                                BLOQUE
                            </label>
                            <select
                                id="reserva-bloque"
                                className="form-select input-custom"
                                value={idBloque}
                                onChange={(evento) => setIdBloque(evento.target.value)}
                                disabled={!idEspacio || enviando}
                            >
                                <option value="">
                                    {idEspacio ? 'Selecciona un bloque' : 'Elige un espacio primero'}
                                </option>
                                {bloquesDelEspacio.map((bloque) => (
                                    <option key={bloque.id_bloque} value={bloque.id_bloque}>
                                        {formatearFecha(bloque.fecha)} · {formatearHora(bloque.hora_inicio)}–{formatearHora(bloque.hora_fin)}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {espacioSeleccionado && (
                        <div className="space-summary-card p-3 rounded-2 mb-3 d-flex justify-content-between align-items-center">
                            <div>
                                <div className="fw-bold text-dark space-title">
                                    {espacioSeleccionado.nombre}
                                </div>
                                <div className="text-secondary space-subtitle">
                                    Aforo {espacioSeleccionado.aforo} · {espacioSeleccionado.sede}
                                    {espacioSeleccionado.pabellon ? ` · Pabellón ${espacioSeleccionado.pabellon}` : ''}
                                </div>
                            </div>
                            {idBloque && (
                                <div className="text-end">
                                    <div className="fw-bold text-dark space-time">
                                        {(() => {
                                            const bloque = bloques.find(
                                                (item) => String(item.id_bloque) === String(idBloque)
                                            );
                                            return bloque
                                                ? `${formatearHora(bloque.hora_inicio)} – ${formatearHora(bloque.hora_fin)}`
                                                : '';
                                        })()}
                                    </div>
                                    <div className="text-secondary space-date">
                                        {(() => {
                                            const bloque = bloques.find(
                                                (item) => String(item.id_bloque) === String(idBloque)
                                            );
                                            return bloque ? formatearFecha(bloque.fecha) : '';
                                        })()}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    <div className="mb-3">
                        <label className="form-label-custom mb-1" htmlFor="reserva-motivo">
                            MOTIVO DE LA RESERVA
                        </label>
                        <input
                            id="reserva-motivo"
                            type="text"
                            className="form-control input-custom"
                            value={motivo}
                            maxLength={500}
                            placeholder="Ej. Avance del proyecto final"
                            onChange={(evento) => setMotivo(evento.target.value)}
                            disabled={enviando}
                        />
                        {!motivoValido && motivo.length > 0 && (
                            <small className="text-danger">El motivo debe tener al menos 5 caracteres.</small>
                        )}
                    </div>

                    <div className="row g-2 mb-3">
                        <div className="col-4 col-sm-3">
                            <label className="form-label-custom mb-1" htmlFor="reserva-asistentes">
                                ASISTENTES
                            </label>
                            <input
                                id="reserva-asistentes"
                                type="number"
                                min="1"
                                max={aforo || undefined}
                                className="form-control input-custom"
                                value={asistentes}
                                onChange={(evento) => setAsistentes(evento.target.value)}
                                disabled={enviando}
                            />
                        </div>

                        <div className="col-8 col-sm-9">
                            <label className="form-label-custom mb-1" htmlFor="reserva-invitados">
                                INVITADOS
                            </label>
                            <div className="invitados-input-container d-flex flex-wrap align-items-center gap-1 p-2">
                                {invitados.map((invitado) => (
                                    <span
                                        key={invitado.id_usuario}
                                        className="badge tag-invitado d-inline-flex align-items-center gap-1"
                                    >
                                        {invitado.nombres} {invitado.apellidos}
                                        <button
                                            type="button"
                                            className="btn-remove-tag"
                                            onClick={() => quitarInvitado(invitado.id_usuario)}
                                            aria-label={`Quitar a ${invitado.nombres}`}
                                            disabled={enviando}
                                        >
                                            ×
                                        </button>
                                    </span>
                                ))}
                                <input
                                    id="reserva-invitados"
                                    type="text"
                                    className="border-0 flex-grow-1"
                                    style={{ minWidth: '160px', outline: 'none' }}
                                    placeholder="Buscar por nombre o correo…"
                                    value={busqueda}
                                    onChange={(evento) => setBusqueda(evento.target.value)}
                                    disabled={enviando}
                                />
                            </div>

                            {buscando && <small className="text-secondary">Buscando…</small>}

                            {!buscando && busqueda.trim().length >= 2 && resultados.length === 0 && (
                                <small className="text-secondary">Sin coincidencias.</small>
                            )}

                            {resultados.length > 0 && (
                                <ul className="list-unstyled invitado-sugerencias mt-1 mb-0">
                                    {resultados.map((usuario) => (
                                        <li key={usuario.id_usuario}>
                                            <button
                                                type="button"
                                                className="btn btn-link p-1 text-decoration-none text-start w-100"
                                                onClick={() => agregarInvitado(usuario)}
                                            >
                                                {usuario.nombres} {usuario.apellidos}
                                                <span className="text-secondary small"> · {usuario.correo}</span>
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}

                            {!invitadosValidos && (
                                <small className="text-danger">
                                    Los invitados no caben en la cantidad de asistentes (incluyéndote).
                                </small>
                            )}
                        </div>
                    </div>

                    {aforo && !asistentesValidos && (
                        <p className="text-danger small mb-2">
                            La cantidad de asistentes debe estar entre 1 y {aforo} (aforo del espacio).
                        </p>
                    )}

                    <div className="tope-semanal-box p-3 rounded-2 d-flex justify-content-between align-items-center">
                        <span className="text-secondary small fw-medium">Tope semanal restante</span>
                        <span className={`fw-bold ${disponibles === 0 ? 'text-danger' : 'text-dark-teal'}`}>
                            {disponibles === undefined
                                ? `— de ${limite} horas`
                                : `${disponibles} de ${limite} horas`}
                        </span>
                    </div>
                </div>

                <div className="card-footer bg-white border-0 px-4 pb-4 pt-0 d-flex justify-content-end align-items-center gap-3">
                    <button
                        type="button"
                        className="btn btn-link-cancel text-decoration-none"
                        onClick={onClose}
                        disabled={enviando}
                    >
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        className={puedeEnviar ? 'btn btn-verde-confirmar' : 'btn btn-disabled-custom'}
                        disabled={!puedeEnviar}
                    >
                        {enviando ? 'Registrando…' : 'Confirmar reserva'}
                    </button>
                </div>
            </form>
        </div>
    );
}

/**
 * Modal: Cancelar Reserva
 */
export function ModalCancelarReserva({
    show,
    onClose,
    onConfirm,
    reserva,
    enviando = false,
    error = ''
}) {
    const [motivoCancelacion, setMotivoCancelacion] = useState('');

    useEffect(() => {
        setMotivoCancelacion('');
    }, [reserva?.id]);

    if (!show) return null;

    const horas = reserva?.horas_para_inicio;
    const ventana = reserva?.ventana_cancelacion_horas ?? 2;
    const permitido = reserva?.permitir_cancelar !== false;

    const mensajeVentana = (() => {
        if (horas === null || horas === undefined) {
            return `Solo puedes cancelar con al menos ${ventana} horas de anticipación.`;
        }

        if (permitido) {
            return `Faltan ${horas} h para el inicio, así que puedes cancelar sin penalidad (mínimo ${ventana} h de anticipación).`;
        }

        return `Faltan ${horas} h para el inicio. La cancelación requiere al menos ${ventana} h de anticipación, por lo que ya no es posible cancelar.`;
    })();

    return (
        <div className="modal-backdrop-custom d-flex align-items-center justify-content-center p-3">
            <div className="card modal-card border-0 shadow-lg w-100">
                <div className="card-header bg-white border-0 pt-4 px-4 pb-0 d-flex justify-content-between align-items-center">
                    <h2 className="h5 fw-bold text-dark mb-0">
                        ¿Cancelar la reserva {reserva?.codigo}?
                    </h2>
                    <button
                        type="button"
                        className="btn-close-custom"
                        onClick={onClose}
                        aria-label="Cerrar"
                        disabled={enviando}
                    >
                        ✕
                    </button>
                </div>

                <div className="card-body p-4">
                    {error && (
                        <div className="alert alert-danger-custom mb-3 p-3 rounded-2" role="alert">
                            {error}
                        </div>
                    )}

                    <div className="space-summary-gray p-3 rounded-2 mb-3">
                        <span className="fw-bold text-dark fs-6">
                            {reserva?.titulo || 'Espacio'}
                        </span>
                        <span className="text-secondary fs-6">
                            {' '}· {formatearFecha(reserva?.fecha)} · {formatearHora(reserva?.hora_inicio)} – {formatearHora(reserva?.hora_fin)}
                        </span>
                    </div>

                    <div className={`alert ${permitido ? 'alert-warning-custom' : 'alert-danger-custom'} mb-3 p-3 rounded-2`}>
                        <strong className="d-block mb-1">Ventana de cancelación:</strong>
                        <span>{mensajeVentana}</span>
                    </div>

                    <div>
                        <label className="form-label-custom mb-1" htmlFor="reserva-motivo-cancelacion">
                            MOTIVO (OPCIONAL)
                        </label>
                        <input
                            id="reserva-motivo-cancelacion"
                            type="text"
                            className="form-control input-custom"
                            placeholder="Ej. Se reprogramó la reunión del grupo"
                            value={motivoCancelacion}
                            onChange={(evento) => setMotivoCancelacion(evento.target.value)}
                            disabled={enviando || !permitido}
                        />
                    </div>
                </div>

                <div className="card-footer bg-white border-0 px-4 pb-4 pt-0 d-flex justify-content-end align-items-center gap-3">
                    <button
                        type="button"
                        className="btn btn-link-mantener text-decoration-none fw-semibold"
                        onClick={onClose}
                        disabled={enviando}
                    >
                        Mantener la reserva
                    </button>
                    <button
                        type="button"
                        className={`btn fw-semibold px-3 py-2 ${permitido ? 'btn-danger-cancelar' : 'btn-disabled-custom'}`}
                        onClick={() => onConfirm(motivoCancelacion)}
                        disabled={!permitido || enviando}
                    >
                        {enviando ? 'Cancelando…' : 'Sí, cancelar'}
                    </button>
                </div>
            </div>
        </div>
    );
}
