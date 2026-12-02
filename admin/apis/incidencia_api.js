
import incidenciaService from '../services/incidencia_service.js';

export const listarIncidencias = async (req, res) => {
    try {
        res.json(await incidenciaService.listarIncidencias());
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const obtenerIncidencia = async (req, res) => {
    try {
        const incidencia = await incidenciaService.obtenerIncidencia(
            req.params.id
        );

        if (!incidencia) {
            return res.status(404).json({
                error: 'Incidencia no encontrada'
            });
        }

        res.json(incidencia);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const listarIncidenciasPorEstado = async (req, res) => {
    try {
        res.json(
            await incidenciaService.listarPorEstado(req.params.estado)
        );
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const crearIncidencia = async (req, res) => {
    try {
        res.status(201).json(
            await incidenciaService.registrarIncidencia(req.body)
        );
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const actualizarIncidencia = async (req, res) => {
    try {
        res.json(
            await incidenciaService.actualizarIncidencia(
                req.params.id,
                req.body
            )
        );
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const resolverIncidencia = async (req, res) => {
    try {
        res.json(
            await incidenciaService.resolverIncidencia(
                req.params.id,
                req.body.id_usuario,
                req.body.descripcion_solucion
            )
        );
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const eliminarIncidencia = async (req, res) => {
    try {
        await incidenciaService.eliminarIncidencia(req.params.id);
        res.json({ mensaje: 'Incidencia eliminada correctamente' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};
