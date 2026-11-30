
import reservaService from '../services/reserva_service.js';

const responderError = (res, error, porDefecto = 400) => {
    const status = error.status || porDefecto;

    return res.status(status).json({
        success: false,
        error: error.message,
        message: error.message
    });
};

const idUsuarioSesion = (req) => req.session?.user?.id_usuario;

// =====================================================
// HU-4 · MIS RESERVAS
// =====================================================

export const listarMisReservas = async (req, res) => {
    try {
        const reservas = await reservaService.listarMisReservas(
            idUsuarioSesion(req),
            {
                estado: req.query.estado,
                desde: req.query.desde,
                hasta: req.query.hasta,
                q: req.query.q,
                historial: req.query.historial
            }
        );

        res.json(reservas);
    } catch (error) {
        responderError(res, error, 500);
    }
};

export const listarMiHistorial = async (req, res) => {
    try {
        const reservas = await reservaService.listarMiHistorial(
            idUsuarioSesion(req),
            {
                estado: req.query.estado,
                desde: req.query.desde,
                hasta: req.query.hasta,
                q: req.query.q
            }
        );

        res.json(reservas);
    } catch (error) {
        responderError(res, error, 500);
    }
};

export const obtenerMiResumen = async (req, res) => {
    try {
        const resumen = await reservaService.obtenerMiResumen(
            idUsuarioSesion(req)
        );

        res.json(resumen);
    } catch (error) {
        responderError(res, error, 500);
    }
};

export const obtenerMiReserva = async (req, res) => {
    try {
        const reserva = await reservaService.obtenerMiReserva(
            req.params.id,
            idUsuarioSesion(req)
        );

        res.json(reserva);
    } catch (error) {
        responderError(res, error, 500);
    }
};

export const crearMiReserva = async (req, res) => {
    try {
        const reserva = await reservaService.crearReservaDeUsuario({
            id_usuario: idUsuarioSesion(req),
            id_bloque: req.body.id_bloque,
            motivo: req.body.motivo,
            cantidad_asistentes: req.body.cantidad_asistentes,
            invitados: req.body.invitados
        });

        res.status(201).json({
            success: true,
            mensaje: 'Reserva registrada correctamente',
            reserva
        });
    } catch (error) {
        responderError(res, error);
    }
};

export const cancelarMiReserva = async (req, res) => {
    try {
        const reserva = await reservaService.cancelarMiReserva(
            req.params.id,
            idUsuarioSesion(req),
            req.body?.motivo
        );

        res.json({
            success: true,
            mensaje: 'Reserva cancelada correctamente',
            reserva
        });
    } catch (error) {
        responderError(res, error);
    }
};

// =====================================================
// API ADMINISTRATIVA (compatibilidad existente)
// =====================================================

export const listarReservas = async (req, res) => {
    try {
        res.json(await reservaService.listarReservas());
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const obtenerReserva = async (req, res) => {
    try {
        const reserva = await reservaService.obtenerReserva(req.params.id);

        if (!reserva) {
            return res.status(404).json({ error: 'Reserva no encontrada' });
        }

        res.json(reserva);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const listarReservasPorUsuario = async (req, res) => {
    try {
        res.json(
            await reservaService.listarReservasDeUsuario(
                req.params.id_usuario
            )
        );
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const crearReserva = async (req, res) => {
    try {
        res.status(201).json(
            await reservaService.registrarReserva(req.body)
        );
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const actualizarReserva = async (req, res) => {
    try {
        res.json(
            await reservaService.actualizarReserva(
                req.params.id,
                req.body
            )
        );
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const cancelarReserva = async (req, res) => {
    try {
        await reservaService.cancelarReserva(
            req.params.id,
            req.body.id_usuario
        );

        res.json({ mensaje: 'Reserva cancelada correctamente' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const eliminarReserva = async (req, res) => {
    try {
        await reservaService.eliminarReserva(req.params.id);
        res.json({ mensaje: 'Reserva eliminada correctamente' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};
