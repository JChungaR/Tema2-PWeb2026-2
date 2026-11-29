import espacioEquipamientoRepository from '../repositories/espacio_equipamiento_repository.js';

const listarEquipamientosDeEspacios = () =>
    espacioEquipamientoRepository.listar();

const obtenerRelacion = (id_espacio, id_equipamiento) =>
    espacioEquipamientoRepository.buscarPorClaves(id_espacio, id_equipamiento);

const asignarEquipamiento = async (datos) => {
    if (!datos.id_espacio || !datos.id_equipamiento ||
        datos.cantidad == null || datos.cantidad < 1) {
        throw new Error('Los datos del equipamiento no son válidos');
    }

    const existente = await obtenerRelacion(
        datos.id_espacio, datos.id_equipamiento
    );

    if (existente) throw new Error('El equipamiento ya está asignado al espacio');

    return espacioEquipamientoRepository.crear(datos);
};

const actualizarAsignacion = async (id_espacio, id_equipamiento, datos) => {
    if (datos.cantidad != null && datos.cantidad < 1) {
        throw new Error('La cantidad debe ser mayor que cero');
    }

    const registro = await espacioEquipamientoRepository.actualizar(
        id_espacio, id_equipamiento, datos
    );

    if (!registro) throw new Error('Asignación no encontrada');
    return registro;
};

const quitarEquipamiento = async (id_espacio, id_equipamiento) => {
    const eliminado = await espacioEquipamientoRepository.eliminar(
        id_espacio, id_equipamiento
    );

    if (!eliminado) throw new Error('Asignación no encontrada');
    return eliminado;
};

export default {
    listarEquipamientosDeEspacios, obtenerRelacion, asignarEquipamiento,
    actualizarAsignacion, quitarEquipamiento
};