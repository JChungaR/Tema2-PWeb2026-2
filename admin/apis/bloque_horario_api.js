
import bloqueService from '../services/bloque_horario_service.js';

export const listarBloques = async (req, res) => {
    try {
        res.json(await bloqueService.listarBloques());
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const obtenerBloque = async (req, res) => {
    try {
        const bloque = await bloqueService.obtenerBloque(req.params.id);

        if (!bloque) {
            return res.status(404).json({ error: 'Bloque no encontrado' });
        }

        res.json(bloque);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const listarBloquesPorEspacio = async (req, res) => {
    try {
        res.json(
            await bloqueService.listarBloquesDisponibles({
                fecha: req.query.fecha,
                id_espacio: req.query.id_espacio,
                desde: req.query.desde
            })
        );
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const crearBloque = async (req, res) => {
    try {
        res.status(201).json(
            await bloqueService.registrarBloque(req.body)
        );
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const actualizarBloque = async (req, res) => {
    try {
        res.json(
            await bloqueService.actualizarBloque(
                req.params.id,
                req.body
            )
        );
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const eliminarBloque = async (req, res) => {
    try {
        await bloqueService.eliminarBloque(req.params.id);
        res.json({ mensaje: 'Bloque eliminado correctamente' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};
