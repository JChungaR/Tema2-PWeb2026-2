// src/pages/reservas/MisReservas.jsx
import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './MisReservas.css';
import { ModalReservarBloque, ModalCancelarReserva } from './ModalReserva.jsx';
import {
    reservasApi,
    OPCIONES_ESTADO,
    claseBadge,
    etiquetaEstado,
    formatearFecha,
    formatearRangoHoras
} from './reservasApi.js';

const FILTROS_INICIALES = {
    estado: '',
    desde: '',
    hasta: '',
    q: ''
};

const ESTADOS_PROXIMOS = ['confirmada', 'en_curso', 'pendiente'];
const ESTADOS_HISTORICOS = ['atendida', 'inasistencia', 'cancelada'];

export function MisReservas() {
    const navigate = useNavigate();

    const [reservas, setReservas] = useState([]);
    const [resumen, setResumen] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [aviso, setAviso] = useState('');

    const [filtros, setFiltros] = useState(FILTROS_INICIALES);
    const [busqueda, setBusqueda] = useState('');
    const [version, setVersion] = useState(0);

    const [showModalReserva, setShowModalReserva] = useState(false);
    const [reservaACancelar, setReservaACancelar] = useState(null);
    const [cancelando, setCancelando] = useState(false);
    const [errorCancelacion, setErrorCancelacion] = useState('');

    // Debounce del buscador
    useEffect(() => {
        const temporizador = setTimeout(() => {
            setFiltros((actuales) => ({ ...actuales, q: busqueda.trim() }));
        }, 350);

        return () => clearTimeout(temporizador);
    }, [busqueda]);

    const cargarResumen = useCallback(async () => {
        try {
            setResumen(await reservasApi.resumen());
        } catch {
            // El resumen es informativo: no bloquea la lista.
        }
    }, []);

    useEffect(() => {
        let activo = true;

        setCargando(true);
        setError('');

        reservasApi
            .listar(filtros)
            .then((datos) => {
                if (activo) setReservas(Array.isArray(datos) ? datos : []);
            })
            .catch((fallo) => {
                if (activo) setError(fallo.message);
            })
            .finally(() => {
                if (activo) setCargando(false);
            });

        return () => {
            activo = false;
        };
    }, [filtros, version]);

    useEffect(() => {
        cargarResumen();
    }, [cargarResumen, version]);

    const recargar = () => setVersion((valor) => valor + 1);

    const cambiarFiltro = (campo, valor) => {
        setFiltros((actuales) => ({ ...actuales, [campo]: valor }));
    };

    const limpiarFiltros = () => {
        setBusqueda('');
        setFiltros(FILTROS_INICIALES);
    };

    const hayFiltrosActivos = Boolean(
        filtros.estado || filtros.desde || filtros.hasta || filtros.q
    );

    const handleVerDetalle = (reserva) =>
        navigate(`/estudiante/detalle/${reserva.id}`);

    const handleAbrirCancelar = (reserva) => {
        setErrorCancelacion('');
        setReservaACancelar(reserva);
    };

    const handleConfirmarCancelacion = async (motivo) => {
        if (!reservaACancelar) return;

        setCancelando(true);
        setErrorCancelacion('');

        try {
            await reservasApi.cancelar(reservaACancelar.id, motivo);
            setAviso(`La reserva ${reservaACancelar.codigo} fue cancelada.`);
            setReservaACancelar(null);
            recargar();
        } catch (fallo) {
            setErrorCancelacion(fallo.message);
        } finally {
            setCancelando(false);
        }
    };

    const handleReservaCreada = (reserva) => {
        setShowModalReserva(false);
        navigate('/estudiante/confirmacion-reserva', {
            state: { reserva }
        });
    };

    const proximas = reservas.filter((reserva) =>
        ESTADOS_PROXIMOS.includes(reserva.estado)
    );

    const historicas = reservas
        .filter((reserva) => ESTADOS_HISTORICOS.includes(reserva.estado))
        .sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));

    const tieneReservas = reservas.length > 0;

    return (
        <div className="container py-4 mis-reservas-page">
            <Header
                resumen={resumen}
                tieneReservas={tieneReservas}
                onBuscarEspacio={() => setShowModalReserva(true)}
            />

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

            <SearchBar
                filtros={filtros}
                onCambiar={cambiarFiltro}
                busqueda={busqueda}
                onBuscar={setBusqueda}
                mostrarFechas={tieneReservas || hayFiltrosActivos}
                onLimpiar={limpiarFiltros}
            />

            {cargando && (
                <div className="card reserva-card border-0 p-5 text-center" role="status" aria-live="polite">
                    <div className="spinner-border text-success mx-auto mb-3" />
                    <p className="text-secondary mb-0">Cargando tus reservas…</p>
                </div>
            )}

            {!cargando && error && (
                <div className="alert alert-danger" role="alert">
                    <strong className="d-block mb-1">No se pudieron cargar las reservas.</strong>
                    <span>{error}</span>
                    <div className="mt-3">
                        <button type="button" className="btn btn-sm btn-outline-danger" onClick={recargar}>
                            Reintentar
                        </button>
                    </div>
                </div>
            )}

            {!cargando && !error && tieneReservas && (
                <div className="d-flex flex-column gap-4">
                    {proximas.length > 0 && (
                        <section>
                            <h2 className="h5 section-title mb-3">Próximas</h2>
                            <div className="row g-3">
                                {proximas.map((reserva) => (
                                    <div className="col-12 col-md-6" key={reserva.id || reserva.codigo}>
                                        <ReservaCard
                                            reserva={reserva}
                                            mostrarCancelar={true}
                                            onCancelarReserva={handleAbrirCancelar}
                                            onVerDetalle={handleVerDetalle}
                                        />
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {historicas.length > 0 && (
                        <section>
                            <h2 className="h5 section-title mb-3">Históricas</h2>
                            <div className="row g-3">
                                {historicas.map((reserva) => (
                                    <div className="col-12 col-md-6" key={reserva.id || reserva.codigo}>
                                        <ReservaCard
                                            reserva={reserva}
                                            mostrarCancelar={false}
                                            mostrarVerDetalle={false}
                                            onCancelarReserva={handleAbrirCancelar}
                                            onVerDetalle={handleVerDetalle}
                                        />
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {historicas.length === 0 && proximas.length > 0 && (
                        <section>
                            <h2 className="h5 section-title mb-3">Históricas</h2>
                            <div className="card empty-state-card border-0 py-4 text-center">
                                <div className="card-body py-3 d-flex flex-column align-items-center justify-content-center">
                                    <p className="text-secondary mb-0 empty-state-text">
                                        {hayFiltrosActivos
                                            ? 'No encontramos reservas pasadas que coincidan con los filtros.'
                                            : 'Tus reservas atendidas, inasistencia y canceladas aparecerán aquí.'}
                                    </p>
                                    {hayFiltrosActivos && (
                                        <button type="button" className="btn btn-outline-verde px-4 py-2 fw-semibold mt-3" onClick={limpiarFiltros}>
                                            Limpiar filtros
                                        </button>
                                    )}
                                </div>
                            </div>
                        </section>
                    )}

                    {proximas.length === 0 && historicas.length === 0 && (
                        <SinResultados onLimpiar={limpiarFiltros} />
                    )}
                </div>
            )}

            {!cargando && !error && !tieneReservas && (
                hayFiltrosActivos
                    ? <SinResultados onLimpiar={limpiarFiltros} />
                    : <ReservasVacio onBuscarEspacio={() => setShowModalReserva(true)} />
            )}

            <ModalReservarBloque
                show={showModalReserva}
                onClose={() => setShowModalReserva(false)}
                onCreada={handleReservaCreada}
                resumen={resumen}
            />

            <ModalCancelarReserva
                show={Boolean(reservaACancelar)}
                reserva={reservaACancelar}
                onClose={() => {
                    setReservaACancelar(null);
                    setErrorCancelacion('');
                }}
                onConfirm={handleConfirmarCancelacion}
                enviando={cancelando}
                error={errorCancelacion}
            />
        </div>
    );
}

export function Header({ resumen, tieneReservas, onBuscarEspacio }) {
    const detalleSemana = resumen
        ? `${resumen.horas_usadas_semana} de ${resumen.limite_horas_semanales} horas usadas esta semana · ${resumen.inasistencias} inasistencia(s) acumulada(s)`
        : null;

    return (
        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center mb-4 gap-3">
            <div>
                <h1 className="h2 fw-bold text-dark mb-1">Mis reservas</h1>
                {detalleSemana && (
                    <p className="text-secondary mb-0 fs-6">{detalleSemana}</p>
                )}
            </div>

            {tieneReservas && (
                <button
                    className="btn btn-verde-principal px-3 py-2 fw-semibold align-self-start align-self-sm-auto"
                    onClick={onBuscarEspacio}
                >
                    Buscar un espacio
                </button>
            )}
        </div>
    );
}

export function SearchBar({
    filtros,
    onCambiar,
    busqueda,
    onBuscar,
    mostrarFechas,
    onLimpiar
}) {
    return (
        <div className="card search-bar-card border-0 p-3 mb-4">
            <div className="row g-2 align-items-center">
                <div className="col-12 col-md-auto">
                    <select
                        className="form-select btn-dropdown-filter w-100"
                        aria-label="Filtrar por estado"
                        value={filtros.estado}
                        onChange={(evento) => onCambiar('estado', evento.target.value)}
                    >
                        {OPCIONES_ESTADO.map((opcion) => (
                            <option key={opcion.valor || 'todos'} value={opcion.valor}>
                                {opcion.etiqueta === 'Todos' ? 'Todos los estados' : opcion.etiqueta}
                            </option>
                        ))}
                    </select>
                </div>

                {mostrarFechas && (
                    <>
                        <div className="col-12 col-sm-6 col-md-auto">
                            <label className="visually-hidden" htmlFor="filtro-desde">Desde</label>
                            <input
                                id="filtro-desde"
                                type="date"
                                className="form-control date-filter-box"
                                value={filtros.desde}
                                onChange={(evento) => onCambiar('desde', evento.target.value)}
                            />
                        </div>
                        <div className="col-12 col-sm-6 col-md-auto">
                            <label className="visually-hidden" htmlFor="filtro-hasta">Hasta</label>
                            <input
                                id="filtro-hasta"
                                type="date"
                                className="form-control date-filter-box"
                                value={filtros.hasta}
                                onChange={(evento) => onCambiar('hasta', evento.target.value)}
                            />
                        </div>
                    </>
                )}

                <div className="col">
                    <label className="visually-hidden" htmlFor="filtro-busqueda">Buscar</label>
                    <input
                        id="filtro-busqueda"
                        type="text"
                        className="form-control search-input"
                        placeholder="Buscar por espacio o código..."
                        value={busqueda}
                        onChange={(evento) => onBuscar(evento.target.value)}
                    />
                </div>

                {(filtros.estado || filtros.desde || filtros.hasta || filtros.q) && (
                    <div className="col-auto">
                        <button type="button" className="btn btn-link p-0 text-decoration-none" onClick={onLimpiar}>
                            Limpiar
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

export function ReservasVacio({ onBuscarEspacio }) {
    return (
        <div className="card empty-state-card border-0 py-5 text-center">
            <div className="card-body py-5 d-flex flex-column align-items-center justify-content-center">
                <div className="empty-icon-box mb-3 d-flex align-items-center justify-content-center">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                    </svg>
                </div>
                <h3 className="h4 fw-bold text-dark mb-2">Aún no tienes reservas</h3>
                <p className="text-secondary mb-4 empty-state-text">
                    Busca una sala o un laboratorio y toma un bloque libre de esta semana. Puedes reservar hasta 8 horas semanales.
                </p>
                <button className="btn btn-verde-principal px-4 py-2 fw-semibold" onClick={onBuscarEspacio}>
                    Buscar un espacio
                </button>
            </div>
        </div>
    );
}

function SinResultados({ onLimpiar }) {
    return (
        <div className="card empty-state-card border-0 py-5 text-center">
            <div className="card-body py-5 d-flex flex-column align-items-center justify-content-center">
                <h3 className="h5 fw-bold text-dark mb-2">Sin resultados</h3>
                <p className="text-secondary mb-4 empty-state-text">
                    No encontramos reservas que coincidan con los filtros seleccionados.
                </p>
                <button type="button" className="btn btn-outline-verde px-4 py-2 fw-semibold" onClick={onLimpiar}>
                    Limpiar filtros
                </button>
            </div>
        </div>
    );
}

export function ReservaCard({ reserva, mostrarCancelar = false, mostrarVerDetalle = true, onCancelarReserva, onVerDetalle }) {
    const detalleExtra = reserva.invitados_count
        ? `${reserva.cantidad_asistentes} asistente(s) · ${reserva.invitados_count} invitado(s)`
        : `${reserva.cantidad_asistentes} asistente(s)`;

    return (
        <div className="card reserva-card border-0 h-100 p-3">
            <div className="card-body p-0 d-flex flex-column">
                <div className="d-flex justify-content-between align-items-start mb-2 gap-2">
                    <h3 className="h6 fw-bold text-dark mb-0 title-space">{reserva.titulo}</h3>
                    <span className={`badge border-0 rounded-1 px-2 py-1 fw-medium ${claseBadge(reserva.estado)}`}>
                        {etiquetaEstado(reserva.estado)}
                    </span>
                </div>

                <div className="text-secondary small mb-1">
                    {formatearFecha(reserva.fecha)} · {formatearRangoHoras(reserva.hora_inicio, reserva.hora_fin)}
                    {reserva.ubicacion ? ` · ${reserva.ubicacion}` : ''}
                </div>

                <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                    <span className="badge text-bg-light border rounded-1 px-2 py-1 fw-medium">
                        {reserva.codigo}
                    </span>
                    <span className="text-secondary small">{detalleExtra}</span>
                </div>

                {(mostrarCancelar || mostrarVerDetalle) && (
                    <>
                        <hr className="hr-card mt-auto mb-3" />
                        <div className="d-flex gap-3 align-items-center justify-content-end">
                            {mostrarCancelar && reserva.permitir_cancelar && (
                                <button
                                    type="button"
                                    className="btn btn-link p-0 text-decoration-none btn-cancelar"
                                    onClick={() => onCancelarReserva(reserva)}
                                >
                                    Cancelar
                                </button>
                            )}
                            {mostrarVerDetalle && (
                                <button
                                    type="button"
                                    className="btn btn-link p-0 text-decoration-none btn-ver-detalle"
                                    onClick={() => onVerDetalle?.(reserva)}
                                >
                                    Ver detalle
                                </button>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

export default MisReservas;
