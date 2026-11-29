
import usuarioService from '../admin/services/usuario_service.js';

// ========================================
// OBTENER USUARIO DE LA SESIÓN
// ========================================

export const sessionInfo = async (req, res) => {
    try {
        if (!req.session || !req.session.user) {
            return res.status(401).json({
                success: false,
                message: 'No hay una sesión activa',
                data: null
            });
        }

        const id = req.session.user.id_usuario;

        const usuario = await usuarioService.obtenerUsuario(id);

        if (!usuario) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado',
                data: null
            });
        }

        const datos = usuario.toJSON();

        // Nunca enviar la contraseña al frontend.
        delete datos.password_hash;

        return res.json({
            success: true,
            message: 'Sesión activa',
            data: {
                user: datos
            }
        });

    } catch (error) {
        console.error('Error al consultar la sesión:', error);

        return res.status(500).json({
            success: false,
            message: 'Error al obtener los datos del usuario'
        });
    }
};


// ========================================
// ACTUALIZAR DATOS PERSONALES
// ========================================

export const actualizarMiCuenta = async (req, res) => {
    try {
        if (!req.session || !req.session.user) {
            return res.status(401).json({
                success: false,
                message: 'No hay una sesión activa'
            });
        }

        const id = req.session.user.id_usuario;

        const { nombres, apellidos, carrera, ciclo } = req.body;

        if (
            !nombres?.trim() ||
            !apellidos?.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: 'Los nombres y apellidos son obligatorios'
            });
        }

        const datosActualizar = {
            nombres: nombres.trim(),
            apellidos: apellidos.trim()
        };

        // Solo actualizar estos campos si fueron enviados.
        if (carrera !== undefined) {
            datosActualizar.carrera = carrera;
        }

        if (ciclo !== undefined) {
            const cicloNumero = Number(ciclo);

            if (!Number.isInteger(cicloNumero) || cicloNumero < 1 || cicloNumero > 10) {
                return res.status(400).json({
                    success: false,
                    message: 'El ciclo debe estar entre 1 y 10'
                });
            }

            datosActualizar.ciclo = cicloNumero;
        }

        const usuario = await usuarioService.actualizarUsuario(
            id,
            datosActualizar
        );

        const datos = usuario.toJSON();
        delete datos.password_hash;

        // Actualizar también la información básica de la sesión.
        req.session.user.nombres = datos.nombres;
        req.session.user.apellidos = datos.apellidos;
        req.session.user.correo = datos.correo;

        return res.json({
            success: true,
            message: 'Datos actualizados correctamente',
            data: {
                user: datos
            }
        });

    } catch (error) {
        console.error('Error al actualizar la cuenta:', error);

        return res.status(500).json({
            success: false,
            message: error.message || 'Error al actualizar los datos'
        });
    }
};

// ========================================
// ACTUALIZAR CONTRASEÑA
// ========================================

export const actualizarContrasena = async (req, res) => {
    try {
        if (!req.session || !req.session.user) {
            return res.status(401).json({
                success: false,
                message: 'No hay una sesión activa'
            });
        }

        const id = req.session.user.id_usuario;

        const {
            actual,
            nueva,
            confirmar
        } = req.body;

        if (!actual || !nueva || !confirmar) {
            return res.status(400).json({
                success: false,
                message: 'Completa todos los campos'
            });
        }

        // Obtener al usuario autenticado.
        const usuario = await usuarioService.obtenerUsuario(id);

        if (!usuario) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }

        // Verificar contraseña actual.
        if (usuario.password_hash !== actual) {
            return res.status(400).json({
                success: false,
                message: 'La contraseña actual es incorrecta'
            });
        }

        // Validar nueva contraseña.
        if (
            nueva.length < 8 ||
            !/[A-Z]/.test(nueva) ||
            !/[0-9]/.test(nueva)
        ) {
            return res.status(400).json({
                success: false,
                message: 'La contraseña debe tener mínimo 8 caracteres, una mayúscula y un número'
            });
        }

        if (nueva !== confirmar) {
            return res.status(400).json({
                success: false,
                message: 'Las contraseñas nuevas no coinciden'
            });
        }

        if (nueva === actual) {
            return res.status(400).json({
                success: false,
                message: 'La nueva contraseña debe ser diferente a la actual'
            });
        }

        // Actualizar contraseña en PostgreSQL.
        await usuarioService.actualizarUsuario(id, {
            password_hash: nueva
        });

        return res.json({
            success: true,
            message: 'Contraseña actualizada correctamente'
        });

    } catch (error) {
        console.error('Error al actualizar contraseña:', error);

        return res.status(500).json({
            success: false,
            message: 'Error al actualizar la contraseña'
        });
    }
};