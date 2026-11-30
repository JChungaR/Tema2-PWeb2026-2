
import usuarioService from '../services/usuario_service.js';

export const listarUsuarios = async (req, res) => {
    try {
        const usuarios = await usuarioService.listarUsuarios();
        res.json(usuarios);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const obtenerUsuario = async (req, res) => {
    try {
        const usuario = await usuarioService.obtenerUsuario(req.params.id);

        if (!usuario) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }

        res.json(usuario);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const obtenerUsuarioPorCorreo = async (req, res) => {    try {
        const usuario = await usuarioService.obtenerUsuarioPorCorreo(req.params.correo);

        if (!usuario) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }

        res.json(usuario);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const crearUsuario = async (req, res) => {
    try {
        const usuario = await usuarioService.registrarUsuario(req.body);
        res.status(201).json(usuario);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const actualizarUsuario = async (req, res) => {
    try {
        const usuario = await usuarioService.actualizarUsuario(
            req.params.id,
            req.body
        );

        res.json(usuario);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const eliminarUsuario = async (req, res) => {
    try {
        await usuarioService.eliminarUsuario(req.params.id);
        res.json({ mensaje: 'Usuario eliminado correctamente' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

/**
 * Búsqueda liviana de usuarios para invitar a una reserva.
 * Solo expone datos públicos (nunca password_hash).
 */
export const buscarUsuarios = async (req, res) => {
    try {
        const texto = req.query.q || req.query.name || '';
        const usuarios = await usuarioService.buscarUsuarios(texto);
        res.json(usuarios);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
