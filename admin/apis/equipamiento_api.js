
import equipamientoService from '../services/equipamiento_service.js';

export const listarEquipamientos = async (req, res) => {
    try {
        res.json(await equipamientoService.listarEquipamientos());
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const obtenerEquipamiento = async (req, res) => {
    try {
        const equipamiento = await equipamientoService.obtenerEquipamiento(
            req.params.id
        );

        if (!equipamiento) {
            return res.status(404).json({
                error: 'Equipamiento no encontrado'
            });
        }

        res.json(equipamiento);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const crearEquipamiento = async (req, res) => {
    try {
        res.status(201).json(
            await equipamientoService.registrarEquipamiento(req.body)
        );
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const actualizarEquipamiento = async (req, res) => {
    try {
        res.json(
            await equipamientoService.actualizarEquipamiento(
                req.params.id,
                req.body
            )
        );
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const eliminarEquipamiento = async (req, res) => {
    try {
        await equipamientoService.eliminarEquipamiento(req.params.id);
        res.json({ mensaje: 'Equipamiento eliminado correctamente' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};
