
import espacioService from '../services/espacio_service.js';

export const listarEspacios = async (req, res) => {
    try {
        res.json(await espacioService.listarEspacios());
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const obtenerEspacio = async (req, res) => {
    try {
        const espacio = await espacioService.obtenerEspacio(req.params.id);

        if (!espacio) {
            return res.status(404).json({ error: 'Espacio no encontrado' });
        }

        res.json(espacio);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const crearEspacio = async (req, res) => {
    try {
        res.status(201).json(
            await espacioService.registrarEspacio(req.body)
        );
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};
    
export const actualizarEspacio = async (req, res) => {
    try {
        res.json(
            await espacioService.actualizarEspacio(
                req.params.id,
                req.body
            )
        );
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const eliminarEspacio = async (req, res) => {
    try {
        await espacioService.eliminarEspacio(req.params.id);
        res.json({ mensaje: 'Espacio eliminado correctamente' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};
