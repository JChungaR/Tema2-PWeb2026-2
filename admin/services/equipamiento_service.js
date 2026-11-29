import equipamientoRepository from '../repositories/equipamiento_repository.js';

const listarEquipamientos = () => equipamientoRepository.listar();
const obtenerEquipamiento = (id) => equipamientoRepository.buscarPorId(id);

const registrarEquipamiento = async (datos) => {
    if (!datos.nombre) throw new Error('El nombre es obligatorio');
    return equipamientoRepository.crear(datos);
};

const actualizarEquipamiento = async (id, datos) => {
    const equipamiento = await equipamientoRepository.actualizar(id, datos);
    if (!equipamiento) throw new Error('Equipamiento no encontrado');
    return equipamiento;
};

const eliminarEquipamiento = async (id) => {
    const eliminado = await equipamientoRepository.eliminar(id);
    if (!eliminado) throw new Error('Equipamiento no encontrado');
    return eliminado;
};

export default {
    listarEquipamientos, obtenerEquipamiento, registrarEquipamiento,
    actualizarEquipamiento, eliminarEquipamiento
};