import rolRepository from '../repositories/rol_repository.js';

const listarRoles = () => rolRepository.listar();
const obtenerRol = (id) => rolRepository.buscarPorId(id);

const registrarRol = async (datos) => {
    if (!datos.nombre) throw new Error('El nombre del rol es obligatorio');
    return rolRepository.crear(datos);
};

const actualizarRol = async (id, datos) => {
    const rol = await rolRepository.actualizar(id, datos);
    if (!rol) throw new Error('Rol no encontrado');
    return rol;
};

const eliminarRol = async (id) => {
    const eliminado = await rolRepository.eliminar(id);
    if (!eliminado) throw new Error('Rol no encontrado');
    return eliminado;
};

export default {
    listarRoles, obtenerRol, registrarRol, actualizarRol, eliminarRol
};