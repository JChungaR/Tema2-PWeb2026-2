
import bloqueoService from '../services/bloqueo_mantenimiento_service.js';

export const listarBloqueos = async (req, res) => {
    try {
        res.json(await bloqueoService.listarBloqueos());
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const obtenerBloqueo = async (req, res) => {
    try {
        const bloqueo = await bloqueoService.obtenerBloqueo(req.params.id);

        if (!bloqueo) {
            return res.status(404).json({
                error: 'Bloqueo no encontrado'
            });
        }

        res.json(bloqueo);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const listarBloqueosPorEspacio = async (req, res) => {
    try {
        res.json(
            await bloqueoService.listarBloqueosDeEspacio(
                req.params.id_espacio
            )
        );
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const crearBloqueo = async (req, res) => {
    try {
        res.status(201).json(
            await bloqueoService.registrarBloqueo(req.body)
        );
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const actualizarBloqueo = async (req, res) => {
    try {
        res.json(
            await bloqueoService.actualizarBloqueo(
                req.params.id,
                req.body
            )
        );
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const eliminarBloqueo = async (req, res) => {
    try {
        await bloqueoService.eliminarBloqueo(req.params.id);
        res.json({ mensaje: 'Bloqueo eliminado correctamente' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};
