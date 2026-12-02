
import historialService from '../services/historial_reserva_service.js';

export const listarHistoriales = async (req, res) => {
    try {
        res.json(await historialService.listarHistoriales());
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const obtenerHistorial = async (req, res) => {
    try {
        const historial = await historialService.obtenerHistorial(
            req.params.id
        );

        if (!historial) {
            return res.status(404).json({
                error: 'Historial no encontrado'
            });
        }

        res.json(historial);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const listarHistorialPorReserva = async (req, res) => {
    try {
        res.json(
            await historialService.listarHistorialDeReserva(
                req.params.id_reserva
            )
        );
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const crearHistorial = async (req, res) => {
    try {
        res.status(201).json(
            await historialService.registrarMovimiento(req.body)
        );
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const eliminarHistorial = async (req, res) => {
    try {
        await historialService.eliminarHistorial(req.params.id);
        res.json({ mensaje: 'Historial eliminado correctamente' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};
