
import rolService from '../services/rol_service.js';

export const listarRoles = async (req, res) => {
    try {
        const roles = await rolService.listarRoles();
        res.json(roles);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const obtenerRol = async (req, res) => {
    try {
        const rol = await rolService.obtenerRol(req.params.id);

        if (!rol) {
            return res.status(404).json({ error: 'Rol no encontrado' });
        }

        res.json(rol);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const crearRol = async (req, res) => {
    try {
        const rol = await rolService.registrarRol(req.body);
        res.status(201).json(rol);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const actualizarRol = async (req, res) => {
    try {
        const rol = await rolService.actualizarRol(
            req.params.id,
            req.body
        );

        res.json(rol);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const eliminarRol = async (req, res) => {
    try {
        await rolService.eliminarRol(req.params.id);
        res.json({ mensaje: 'Rol eliminado correctamente' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};
