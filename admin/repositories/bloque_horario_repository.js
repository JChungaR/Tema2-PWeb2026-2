import { Op } from 'sequelize';
import { BloqueHorario, Espacio } from '../models/index.js';

const listar = () => BloqueHorario.findAll({
    include: [{ model: Espacio }]
});

const buscarPorId = (id) => BloqueHorario.findByPk(id, {
    include: [{ model: Espacio }]
});

const buscarPorEspacio = (id_espacio) =>
    BloqueHorario.findAll({ where: { id_espacio } });

/**
 * Bloques disponibles con filtros opcionales.
 * Sin filtros devuelve todos los bloques libres.
 */
const buscarDisponibles = ({ fecha, id_espacio, desde } = {}) => {
    const where = { estado: 'disponible' };

    if (fecha) where.fecha = fecha;
    if (id_espacio) where.id_espacio = id_espacio;
    if (!fecha && desde) where.fecha = { [Op.gte]: desde };

    return BloqueHorario.findAll({
        where,
        include: [{ model: Espacio }],
        order: [['fecha', 'ASC'], ['hora_inicio', 'ASC']]
    });
};

const crear = (datos, opciones = {}) =>
    BloqueHorario.create(datos, opciones);

const actualizar = async (id, datos, opciones = {}) => {
    const registro = await BloqueHorario.findByPk(id, opciones);
    if (!registro) return null;
    return registro.update(datos, opciones);
};

const eliminar = async (id) => {
    const registro = await BloqueHorario.findByPk(id);
    if (!registro) return false;
    await registro.destroy();
    return true;
};

export default {
    listar, buscarPorId, buscarPorEspacio, buscarDisponibles,
    crear, actualizar, eliminar
};