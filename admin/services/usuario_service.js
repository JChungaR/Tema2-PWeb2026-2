import usuarioRepository from '../repositories/usuario_repository.js';

const listarUsuarios = () => usuarioRepository.listar();

const obtenerUsuario = (id) => usuarioRepository.buscarPorId(id);

const obtenerUsuarioPorCorreo = (correo) =>
    usuarioRepository.buscarPorCorreo(correo);

const registrarUsuario = async (datos) => {
    if (
        !datos.nombres ||
        !datos.apellidos ||
        !datos.correo ||
        !datos.password_hash ||
        !datos.id_rol
    ) {
        throw new Error('Completa los campos obligatorios');
    }

    const correo = datos.correo.trim().toLowerCase();

    const existente = await usuarioRepository.buscarPorCorreo(correo);

    if (existente) {
        throw new Error('El correo ya está registrado');
    }

    return usuarioRepository.crear({
        ...datos,
        correo
    });
};

const iniciarSesion = async (correo, password) => {
    const usuario = await usuarioRepository.buscarPorCorreo(
        correo.trim().toLowerCase()
    );

    if (!usuario || usuario.password_hash !== password) {
        throw new Error('Correo o contraseña incorrectos');
    }

    if (usuario.estado !== 'activo') {
        throw new Error(
            usuario.estado === 'pendiente'
                ? 'Tu cuenta está pendiente de aprobación'
                : 'Tu cuenta no está activa'
        );
    }

    return usuario;
};

const actualizarUsuario = async (id, datos) => {
    const usuario = await usuarioRepository.actualizar(id, datos);

    if (!usuario) {
        throw new Error('Usuario no encontrado');
    }

    return usuario;
};

const eliminarUsuario = async (id) => {
    const eliminado = await usuarioRepository.eliminar(id);

    if (!eliminado) {
        throw new Error('Usuario no encontrado');
    }

    return eliminado;
};

const buscarUsuarios = (texto, limite = 8) => {
    const termino = String(texto || '').trim();

    if (termino.length < 2) {
        return Promise.resolve([]);
    }

    return usuarioRepository.buscarPorTexto(termino, limite);
};

const buscarUsuariosPorIds = (ids) => {
    const lista = (Array.isArray(ids) ? ids : [])
        .map((id) => Number(id))
        .filter((id) => Number.isInteger(id) && id > 0);

    if (!lista.length) {
        return Promise.resolve([]);
    }

    return usuarioRepository.buscarPorIds(lista);
};

const generarCodigoEstudiante = async () => {    const anio = new Date().getFullYear();

    const ultimoUsuario =
        await usuarioRepository.buscarUltimoCodigoEstudiante(anio);

    let correlativo = 1;

    if (ultimoUsuario?.codigo) {
        const ultimoCorrelativo = parseInt(
            ultimoUsuario.codigo.substring(4),
            10
        );

        correlativo = ultimoCorrelativo + 1;
    }

    if (correlativo > 9999) {
        throw new Error('Se agotaron los códigos disponibles para este año');
    }

    return `${anio}${String(correlativo).padStart(4, '0')}`;
};

export default {
    listarUsuarios,
    obtenerUsuario,
    obtenerUsuarioPorCorreo,
    registrarUsuario,
    iniciarSesion,
    actualizarUsuario,
    eliminarUsuario,
    buscarUsuarios,
    buscarUsuariosPorIds,
    generarCodigoEstudiante
};