
import invitadoService from '../services/invitado_reserva_service.js';

export const listarInvitados = async (req, res) => {
    try {
        res.json(await invitadoService.listarInvitados());
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const listarInvitadosPorReserva = async (req, res) => {
    try {
        res.json(
            await invitadoService.listarInvitadosDeReserva(
                req.params.id_reserva
            )
        );
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const crearInvitado = async (req, res) => {
    try {
        res.status(201).json(
            await invitadoService.agregarInvitado(req.body)
        );
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const eliminarInvitado = async (req, res) => {
    try {
        await invitadoService.quitarInvitado(
            req.params.id_reserva,
            req.params.id_usuario
        );

        res.json({ mensaje: 'Invitado eliminado correctamente' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};
