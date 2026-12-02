import { SeguimientoIncidencia, Usuario } from '../models/index.js';

const listar = () => SeguimientoIncidencia.findAll({
    include: [{ model: Usuario }]
});

const buscarPorId = (id) => SeguimientoIncidencia.findByPk(id, {
    include: [{ model: Usuario }]
});

const buscarPorIncidencia = (id_incidencia) =>
    SeguimientoIncidencia.findAll({
        where: { id_incidencia },
        order: [['fecha_hora', 'DESC']]
    });

const crear = (datos) => SeguimientoIncidencia.create(datos);

const eliminar = async (id) => {
    const registro = await SeguimientoIncidencia.findByPk(id);
    if (!registro) return false;
    await registro.destroy();
    return true;
};

export default {
    listar, buscarPorId, buscarPorIncidencia, crear, eliminar
};