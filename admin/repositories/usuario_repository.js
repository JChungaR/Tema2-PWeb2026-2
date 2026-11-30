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

const buscarPorIds = (ids) => Usuario.findAll({
    where: { id_usuario: { [Op.in]: ids } },
    attributes: ['id_usuario', 'nombres', 'apellidos', 'correo']
});

const buscarPorTexto = (texto, limite = 8) => Usuario.findAll({
    where: {
        [Op.or]: [
            { nombres: { [Op.iLike]: `%${texto}%` } },
            { apellidos: { [Op.iLike]: `%${texto}%` } },
            { correo: { [Op.iLike]: `%${texto}%` } },
            { codigo: { [Op.iLike]: `%${texto}%` } }
        ]
    },
    attributes: ['id_usuario', 'nombres', 'apellidos', 'correo', 'codigo'],
    order: [['apellidos', 'ASC'], ['nombres', 'ASC']],
    limit: limite
});

export default {
    listar, buscarPorId, buscarPorCorreo, crear, actualizar, eliminar, buscarUltimoCodigoEstudiante,
    buscarPorIds, buscarPorTexto
};