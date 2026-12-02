import { HorarioAtencion, Espacio } from '../models/index.js';

const listar = () => HorarioAtencion.findAll({
    include: [{ model: Espacio }]
});

const buscarPorId = (id) => HorarioAtencion.findByPk(id, {
    include: [{ model: Espacio }]
});

const buscarPorEspacio = (id_espacio) =>
    HorarioAtencion.findAll({ where: { id_espacio } });

const crear = (datos) => HorarioAtencion.create(datos);

const actualizar = async (id, datos) => {
    const registro = await HorarioAtencion.findByPk(id);
    if (!registro) return null;
    return registro.update(datos);
};

const eliminar = async (id) => {
    const registro = await HorarioAtencion.findByPk(id);
    if (!registro) return false;
    await registro.destroy();
    return true;
};

export default {
    listar, buscarPorId, buscarPorEspacio, crear, actualizar, eliminar
};