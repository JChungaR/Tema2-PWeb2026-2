
import reservaService from '../services/reserva_service.js';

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
