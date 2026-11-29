
import espacioEquipamientoService from '../services/espacio_equipamiento_service.js';

export const listarAsignaciones = async (req, res) => {
    try {
        res.json(
            await espacioEquipamientoService.listarEquipamientosDeEspacios()
        );
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const obtenerAsignacion = async (req, res) => {
    try {
        const registro = await espacioEquipamientoService.obtenerRelacion(
            req.params.id_espacio,
            req.params.id_equipamiento
        );

        if (!registro) {
            return res.status(404).json({
                error: 'Asignación no encontrada'
            });
        }

        res.json(registro);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const crearAsignacion = async (req, res) => {
    try {
        res.status(201).json(
            await espacioEquipamientoService.asignarEquipamiento(req.body)
        );
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const actualizarAsignacion = async (req, res) => {
    try {
        res.json(
            await espacioEquipamientoService.actualizarAsignacion(
                req.params.id_espacio,
                req.params.id_equipamiento,
                req.body
            )
        );
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const eliminarAsignacion = async (req, res) => {
    try {
        await espacioEquipamientoService.quitarEquipamiento(
            req.params.id_espacio,
            req.params.id_equipamiento
        );

        res.json({ mensaje: 'Asignación eliminada correctamente' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};
