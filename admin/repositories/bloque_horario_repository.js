import { BloqueHorario, Espacio } from '../models/index.js';

const listar = () => BloqueHorario.findAll({
    include: [{ model: Espacio }]
});

const buscarPorId = (id) => BloqueHorario.findByPk(id, {
    include: [{ model: Espacio }]
});

const buscarPorIdParaActualizar = (id, transaction) =>
    BloqueHorario.findByPk(id, { transaction, lock: true });

const buscarPorEspacio = (id_espacio) =>
    BloqueHorario.findAll({ where: { id_espacio } });

const buscarDisponibles = (fecha, id_espacio) =>
    BloqueHorario.findAll({
        where: { fecha, id_espacio, estado: 'disponible' }
    });

const crear = (datos) => BloqueHorario.create(datos);

const actualizar = async (id, datos) => {
    const registro = await BloqueHorario.findByPk(id);
    if (!registro) return null;
    return registro.update(datos);
};

const eliminar = async (id) => {
    const registro = await BloqueHorario.findByPk(id);
    if (!registro) return false;
    await registro.destroy();
    return true;
};

export default {
    listar, buscarPorId, buscarPorIdParaActualizar, buscarPorEspacio, buscarDisponibles,
    crear, actualizar, eliminar
};
