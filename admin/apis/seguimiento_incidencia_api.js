
import seguimientoService from '../services/seguimiento_incidencia_service.js';

export const listarSeguimientos = async (req, res) => {
    try {
        res.json(await seguimientoService.listarSeguimientos());
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const obtenerSeguimiento = async (req, res) => {
    try {
        const seguimiento = await seguimientoService.obtenerSeguimiento(
            req.params.id
        );

        if (!seguimiento) {
            return res.status(404).json({
                error: 'Seguimiento no encontrado'
            });
        }

        res.json(seguimiento);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const listarSeguimientosPorIncidencia = async (req, res) => {
    try {
        res.json(
            await seguimientoService.listarSeguimientosDeIncidencia(
                req.params.id_incidencia
            )
        );
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const crearSeguimiento = async (req, res) => {
    try {
        res.status(201).json(
            await seguimientoService.registrarSeguimiento(req.body)
        );
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const eliminarSeguimiento = async (req, res) => {
    try {
        await seguimientoService.eliminarSeguimiento(req.params.id);
        res.json({ mensaje: 'Seguimiento eliminado correctamente' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};
