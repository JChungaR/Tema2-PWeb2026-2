
import horarioService from '../services/horario_atencion_service.js';

export const listarHorarios = async (req, res) => {
    try {
        res.json(await horarioService.listarHorarios());
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const obtenerHorario = async (req, res) => {
    try {
        const horario = await horarioService.obtenerHorario(req.params.id);

        if (!horario) {
            return res.status(404).json({
                error: 'Horario no encontrado'
            });
        }

        res.json(horario);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const listarHorariosPorEspacio = async (req, res) => {
    try {
        res.json(
            await horarioService.listarHorariosDeEspacio(
                req.params.id_espacio
            )
        );
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const crearHorario = async (req, res) => {
    try {
        res.status(201).json(
            await horarioService.registrarHorario(req.body)
        );
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const actualizarHorario = async (req, res) => {
    try {
        res.json(
            await horarioService.actualizarHorario(
                req.params.id,
                req.body
            )
        );
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const eliminarHorario = async (req, res) => {
    try {
        await horarioService.eliminarHorario(req.params.id);
        res.json({ mensaje: 'Horario eliminado correctamente' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};
