import { Usuario, Rol } from '../models/index.js';
import { Op } from 'sequelize';

const listar = () => Usuario.findAll({
    include: [{ model: Rol }]
});

const buscarPorId = (id) => Usuario.findByPk(id, {
    include: [{ model: Rol }]
});

const buscarPorCorreo = (correo) => Usuario.findOne({
    where: { correo },
    include: [{ model: Rol }]
});

const crear = (datos) => Usuario.create(datos);

const actualizar = async (id, datos) => {
    const registro = await Usuario.findByPk(id);
    if (!registro) return null;
    return registro.update(datos);
};

const eliminar = async (id) => {
    const registro = await Usuario.findByPk(id);
    if (!registro) return false;
    await registro.destroy();
    return true;
};

const buscarUltimoCodigoEstudiante = (anio) => {
    return Usuario.findOne({
        attributes: ['codigo'],
        where: {
            codigo: {
                [Op.like]: `${anio}%`
            }
        },
        order: [['codigo', 'DESC']]
    });
};

export default {
    listar, buscarPorId, buscarPorCorreo, crear, actualizar, eliminar, buscarUltimoCodigoEstudiante
};