import { Op, fn, col } from 'sequelize';
import {
    sequelize,
    Espacio,
    Equipamiento,
    EspacioEquipamiento,
    HorarioAtencion,
    BloqueHorario,
    Reserva,
    HistorialEstadoEspacio
} from '../models/index.js';

const listarEspacios = () => Espacio.findAll({
    order: [['codigo', 'ASC']]
});

const contarReservasVigentes = () => BloqueHorario.findAll({
    attributes: [
        'id_espacio',
        [fn('COUNT', col('Reserva.id_reserva')), 'cantidad']
    ],
    where: {
        fecha: { [Op.gte]: new Date().toISOString().slice(0, 10) }
    },
    include: [{
        model: Reserva,
        attributes: [],
        required: true,
        where: { estado: { [Op.notIn]: ['cancelada', 'rechazada'] } }
    }],
    group: ['BloqueHorario.id_espacio'],
    raw: true
});

const buscarPorCodigo = (codigo, transaction) => Espacio.findOne({
    where: { codigo },
    include: [{
        model: Equipamiento,
        through: { attributes: ['cantidad'] }
    }],
    transaction
});

const crear = (datos) => Espacio.create(datos);

const listarEquipamientos = () => Equipamiento.findAll({
    order: [['nombre', 'ASC']]
});

const reemplazarEquipamiento = (idEspacio, items) => sequelize.transaction(async (transaction) => {
    await EspacioEquipamiento.destroy({
        where: { id_espacio: idEspacio },
        transaction
    });

    for (const item of items) {
        const [equipamiento] = await Equipamiento.findOrCreate({
            where: { nombre: item.nombre.trim() },
            defaults: { nombre: item.nombre.trim() },
            transaction
        });

        await EspacioEquipamiento.create({
            id_espacio: idEspacio,
            id_equipamiento: equipamiento.id_equipamiento,
            cantidad: item.cantidad
        }, { transaction });
    }

    return true;
});

const listarHorarios = (idEspacio) => HorarioAtencion.findAll({
    where: { id_espacio: idEspacio },
    order: [['dia_semana', 'ASC']]
});

const reemplazarHorarios = (idEspacio, horarios) => sequelize.transaction(async (transaction) => {
    await HorarioAtencion.destroy({
        where: { id_espacio: idEspacio },
        transaction
    });

    if (horarios.length) {
        await HorarioAtencion.bulkCreate(
            horarios.map((horario) => ({ ...horario, id_espacio: idEspacio })),
            { transaction }
        );
    }

    return HorarioAtencion.findAll({
        where: { id_espacio: idEspacio },
        order: [['dia_semana', 'ASC']],
        transaction
    });
});

const cambiarEstado = (espacio, estado, motivo, idUsuario) =>
    sequelize.transaction(async (transaction) => {
        const estadoAnterior = espacio.estado;
        await espacio.update({ estado }, { transaction });

        await HistorialEstadoEspacio.create({
            id_espacio: espacio.id_espacio,
            id_usuario: idUsuario,
            estado_anterior: estadoAnterior,
            estado_nuevo: estado,
            motivo
        }, { transaction });

        let reservasCanceladas = 0;
        if (estado !== 'activo') {
            const bloques = await BloqueHorario.findAll({
                attributes: ['id_bloque'],
                where: {
                    id_espacio: espacio.id_espacio,
                    fecha: { [Op.gte]: new Date().toISOString().slice(0, 10) }
                },
                transaction
            });

            const idsBloques = bloques.map((bloque) => bloque.id_bloque);
            if (idsBloques.length) {
                const [cantidad] = await Reserva.update(
                    { estado: 'cancelada' },
                    {
                        where: {
                            id_bloque: { [Op.in]: idsBloques },
                            estado: { [Op.notIn]: ['cancelada', 'rechazada'] }
                        },
                        transaction
                    }
                );
                reservasCanceladas = cantidad;
            }
        }

        return { espacio, reservasCanceladas };
    });

export default {
    listarEspacios,
    contarReservasVigentes,
    buscarPorCodigo,
    crear,
    listarEquipamientos,
    reemplazarEquipamiento,
    listarHorarios,
    reemplazarHorarios,
    cambiarEstado
};
