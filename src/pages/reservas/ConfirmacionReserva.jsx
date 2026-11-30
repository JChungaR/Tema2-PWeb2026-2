// src/pages/reservas/ConfirmacionReserva.jsx
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import './ConfirmacionReserva.css';
import {
    reservasApi,
    claseBadge,
    etiquetaEstado,
    formatearFecha,
    formatearRangoHoras
} from './reservasApi.js';

export default function ConfirmacionReserva({
    codigo: codigoProp,
    espacio: espacioProp,
    fecha: fechaProp,
    rangoHrs: rangoProp,
    asistentes: asistentesProp
}) {
    const location = useLocation();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const parametros = searchParams.toString();

    const [reserva, setReserva] = useState(location.state?.reserva || null);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (reserva) return undefined;

        const id = searchParams.get('id');
        const codigo = searchParams.get('codigo');

        if (!id && !codigo) return undefined;

        let activo = true;

        setCargando(true);
        setError('');

        reservasApi
            .listar()
            .then((lista) => {
                if (!activo) return;

                const encontrada = id
                    ? lista.find((item) => String(item.id) === String(id))
                    : lista.find((item) => item.codigo === codigo);

                if (encontrada) {
                    setReserva(encontrada);
                } else {
                    setError('No encontramos la reserva solicitada.');
                }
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
    }, [parametros, reserva, searchParams]);

    const codigo = reserva?.codigo || codigoProp;
    const espacio = reserva?.titulo || espacioProp;
    const fecha = reserva ? formatearFecha(reserva.fecha) : fechaProp;
    const rangoHrs = reserva
        ? formatearRangoHoras(reserva.hora_inicio, reserva.hora_fin)
        : rangoProp;
    const asistentes = reserva
        ? `${reserva.cantidad_asistentes} (${reserva.invitados_count} invitados)`
        : asistentesProp;

    if (cargando) {
        return (
            <div className="pagina-confirmacion min-vh-100 d-flex flex-column align-items-center justify-content-center p-3">
                <div className="spinner-border text-success mb-3" role="status" />
                <p className="text-secondary mb-0">Cargando la reserva…</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="pagina-confirmacion min-vh-100 d-flex flex-column align-items-center justify-content-center p-3">
                <div className="alerta-exito w-100 rounded p-2 px-3 mb-4 d-flex align-items-center gap-2">
                    <span className="fw-bold">!</span> {error}
                </div>
                <button
                    type="button"
                    className="btn btn-verde-principal px-4 py-2 fw-semibold"
                    onClick={() => navigate('/estudiante/mis-reservas')}
                >
                    Ir a mis reservas
                </button>
            </div>
        );
    }

    if (!codigo) {
        return (
            <div className="pagina-confirmacion min-vh-100 d-flex flex-column align-items-center justify-content-center p-3">
                <div className="confirmacion-bloque w-100 p-4 p-md-5 rounded-4 border d-flex flex-column align-items-center">
                    <h1 className="confirmacion-msg text-center mb-3">No hay una reserva reciente</h1>
                    <p className="text-secondary text-center mb-4">
                        Cuando reserves un bloque verás aquí el código de tu reserva.
                    </p>
                    <button
                        type="button"
                        className="btn btn-verde-principal px-4 py-2 fw-semibold"
                        onClick={() => navigate('/estudiante/mis-reservas')}
                    >
                        Ir a mis reservas
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="pagina-confirmacion min-vh-100 d-flex flex-column align-items-center justify-content-center p-3">
            <div className="alerta-exito w-100 rounded p-2 px-3 mb-4 d-flex align-items-center gap-2">
                <span className="fw-bold">✓</span> Reserva registrada correctamente.
            </div>

            <div className="confirmacion-bloque w-100 p-4 p-md-5 rounded-4 border d-flex flex-column align-items-center">
                <div className="icono-exito rounded-circle d-flex align-items-center justify-content-center mb-3">
                    ✓
                </div>

                <h1 className="confirmacion-msg text-center mb-4">Tu bloque quedó reservado</h1>

                <div className="codigo-bloque w-100 p-3 text-center mb-4 rounded-3">
                    <p className="titulo-contenedor text-uppercase mb-1">Código de Reserva</p>
                    <p className="codigo-contenedor m-0">{codigo}</p>
                </div>

                <div className="detalles_bloque w-100 pt-3 border-top d-flex flex-column gap-2">
                    <div className="detalles d-flex justify-content-between align-items-center">
                        <span className="detalles-titulo">Espacio</span>
                        <span className="detalles-var text-end">{espacio || '—'}</span>
                    </div>
                    <div className="detalles d-flex justify-content-between align-items-center">
                        <span className="detalles-titulo">Fecha</span>
                        <span className="detalles-var text-end">{fecha || '—'}</span>
                    </div>
                    <div className="detalles d-flex justify-content-between align-items-center">
                        <span className="detalles-titulo">Bloque</span>
                        <span className="detalles-var text-end">{rangoHrs || '—'}</span>
                    </div>
                    <div className="detalles d-flex justify-content-between align-items-center">
                        <span className="detalles-titulo">Asistentes</span>
                        <span className="detalles-var text-end">{asistentes || '—'}</span>
                    </div>
                    {reserva && (
                        <div className="detalles d-flex justify-content-between align-items-center">
                            <span className="detalles-titulo">Estado</span>
                            <span className={`badge ${claseBadge(reserva.estado)} px-2 py-1 border-0 rounded-1 fw-medium`}>
                                {etiquetaEstado(reserva.estado)}
                            </span>
                        </div>
                    )}
                </div>

                <div className="d-flex flex-column flex-sm-row gap-2 w-100 mt-4">
                    {reserva && (
                        <button
                            type="button"
                            className="btn btn-verde-principal px-4 py-2 fw-semibold flex-grow-1"
                            onClick={() => navigate(`/estudiante/detalle/${reserva.id}`)}
                        >
                            Ver detalle
                        </button>
                    )}
                    <button
                        type="button"
                        className="btn btn-outline-verde px-4 py-2 fw-semibold flex-grow-1"
                        onClick={() => navigate('/estudiante/mis-reservas')}
                    >
                        Ir a mis reservas
                    </button>
                </div>
            </div>
        </div>
    );
}
