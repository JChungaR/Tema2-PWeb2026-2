import {
    BloqueoMantenimiento, Espacio, Usuario
} from '../models/index.js';

const listar = () => BloqueoMantenimiento.findAll({
    include: [
        { model: Espacio },
        { model: Usuario, as: 'encargado' }
    ]
});

const buscarPorId = (id) => BloqueoMantenimiento.findByPk(id, {
    include: [
        { model: Espacio },
        { model: Usuario, as: 'encargado' }
    ]
});

const buscarPorEspacio = (id_espacio) =>
    BloqueoMantenimiento.findAll({ where: { id_espacio } });

const crear = (datos) => BloqueoMantenimiento.create(datos);

const actualizar = async (id, datos) => {
    const registro = await BloqueoMantenimiento.findByPk(id);
    if (!registro) return null;
    return registro.update(datos);
};

const eliminar = async (id) => {
    const registro = await BloqueoMantenimiento.findByPk(id);
    if (!registro) return false;
    await registro.destroy();
    return true;
};

export default {
    listar, buscarPorId, buscarPorEspacio, crear, actualizar, eliminar
};