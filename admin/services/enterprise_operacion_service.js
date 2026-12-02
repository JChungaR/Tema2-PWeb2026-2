import repository from '../repositories/enterprise_operacion_repository.js';

const zona = 'America/Lima';
const fechaLocal = new Intl.DateTimeFormat('en-CA', { timeZone: zona });
const horaLocal = new Intl.DateTimeFormat('en-GB', {
    timeZone: zona, hour: '2-digit', minute: '2-digit', second: '2-digit'
});
const estados = {
    pendiente: 'Pendiente', confirmada: 'Confirmada', en_curso: 'En curso',
    atendida: 'Atendida', completada: 'Atendida', inasistencia: 'Inasistencia', cancelada: 'Cancelada'
};

function errorOperacion(message, status = 400) {
    return Object.assign(new Error(message), { status });
}

function sedeDe(usuario) {
    if (!usuario.sede_asignada) throw errorOperacion('El encargado no tiene sede asignada.', 403);
    return usuario.sede_asignada;
}

function esFecha(fecha) {
    if (typeof fecha !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;
    const dia = new Date(fecha);
    return !Number.isNaN(+dia) && dia.toISOString().slice(0, 10) === fecha;
}

function horaDeTolerancia(bloque) {
    return new Date(+new Date(`${bloque.fecha}T${bloque.hora_inicio.slice(0, 8)}-05:00`) + 15 * 60000);
}

function nombre(usuario) {
    return `${usuario.nombres} ${usuario.apellidos}`;
}

function presentarReserva(reserva, ahora = new Date()) {
    const { Usuario: usuario, BloqueHorario: bloque } = reserva;
    const espacio = bloque.Espacio;
    const tolerancia = horaDeTolerancia(bloque);
    const cancelacion = reserva.HistorialReservas?.[0];
    return {
        id: reserva.id_reserva,
        reservationCode: reserva.codigo_reserva,
        date: bloque.fecha.split('-').reverse().join('/'),
        startTime: bloque.hora_inicio.slice(0, 5),
        endTime: bloque.hora_fin.slice(0, 5),
        student: nombre(usuario),
        studentCode: usuario.codigo,
        email: usuario.correo,
        accumulatedNoShows: usuario.inasistencias,
        reason: reserva.motivo,
        attendees: reserva.cantidad_asistentes,
        guests: reserva.invitados.map(nombre),
        status: estados[reserva.estado] || reserva.estado,
        arrivalTime: reserva.get('hora_llegada_local'),
        noShowAvailableAt: horaLocal.format(tolerancia).slice(0, 5),
        minutesRemaining: Math.max(0, Math.ceil((tolerancia - ahora) / 60000)),
        minutesPastStart: Math.max(0, Math.floor((ahora - tolerancia) / 60000) + 15),
        canRegisterArrival: reserva.estado === 'confirmada' && bloque.fecha === fechaLocal.format(ahora),
        canMarkNoShow: reserva.estado === 'confirmada' && ahora >= tolerancia,
        canCancel: ['pendiente', 'confirmada'].includes(reserva.estado),
        cancellationSource: cancelacion?.accion === 'cancelacion' ? null : cancelacion && 'Encargado',
        cancellationDetail: cancelacion?.descripcion,
        space: { code: espacio.codigo, name: espacio.nombre, location: [espacio.sede, espacio.pabellon].filter(Boolean).join(' · ') }
    };
}

const listarEspacios = (usuario) => repository.listarEspacios(sedeDe(usuario));

const listarReservas = async (usuario, { fecha, texto, espacio, estado }) => {
    if (fecha !== undefined && !esFecha(fecha)) throw errorOperacion('La fecha no es válida.');
    if ([texto, espacio, estado].some((valor) => valor !== undefined && typeof valor !== 'string')) {
        throw errorOperacion('Los filtros no son válidos.');
    }
    const reservas = await repository.listarReservas(sedeDe(usuario), { fecha, texto: texto?.trim(), espacio, estado });
    return reservas.map((reserva) => presentarReserva(reserva));
};

function validarId(id) {
    if (!/^\d+$/.test(id) || Number(id) < 1 || Number(id) > 2147483647) {
        throw errorOperacion('El identificador de reserva no es válido.');
    }
}

async function buscarReserva(usuario, id, transaction) {
    validarId(id);
    const [reserva] = await repository.listarReservas(sedeDe(usuario), { id }, transaction);
    if (!reserva) throw errorOperacion('Reserva no encontrada.', 404);
    return reserva;
}

const obtenerReserva = async (usuario, id) => presentarReserva(await buscarReserva(usuario, id));

const registrarOperacion = (usuario, id, accion, datos) => repository.sequelize.transaction(async (transaction) => {
    const referencia = await buscarReserva(usuario, id, transaction);
    const [bloque] = await repository.bloquearTurnos([referencia.id_bloque], transaction);
    const reservas = await repository.buscarReservasDeTurnos([referencia.id_bloque], transaction);
    const reserva = reservas.find((registro) => registro.id_reserva === Number(id));
    if (!bloque || !reserva) throw errorOperacion('Reserva no encontrada.', 404);
    const ahora = new Date();
    let cambios;
    let descripcion;
    switch (accion) {
        case 'llegada':
            if (reserva.estado !== 'confirmada' || bloque.fecha !== fechaLocal.format(ahora)) {
                throw errorOperacion('La llegada solo se registra para reservas confirmadas de hoy.', 409);
            }
            cambios = {
                estado: 'atendida',
                hora_llegada: `${bloque.fecha} ${horaLocal.format(ahora)}`
            };
            descripcion = ahora >= horaDeTolerancia(bloque) ? 'Llegada tardía registrada.' : 'Llegada registrada.';
            break;
        case 'inasistencia':
            if (reserva.estado !== 'confirmada' || ahora < horaDeTolerancia(bloque)) {
                throw errorOperacion('La reserva debe estar confirmada y haber vencido la tolerancia de 15 minutos.', 409);
            }
            cambios = { estado: 'inasistencia' };
            descripcion = 'Inasistencia registrada.';
            await repository.incrementarInasistencias(reserva.id_usuario, transaction);
            break;
        case 'cancelacion_encargado': {
            if (!['pendiente', 'confirmada'].includes(reserva.estado)) {
                throw errorOperacion('La reserva ya no puede cancelarse.', 409);
            }
            const motivo = typeof datos.motivo === 'string' ? datos.motivo.trim() : '';
            const detalle = typeof datos.detalle === 'string' ? datos.detalle.trim() : '';
            descripcion = detalle ? `${motivo}\n${detalle}` : motivo;
            if (!motivo || descripcion.length > 500) {
                throw errorOperacion('Indica el motivo. El motivo y el detalle admiten hasta 500 caracteres en total.');
            }
            cambios = { estado: 'cancelada' };
            if (bloque.estado === 'reservado') await bloque.update({ estado: 'disponible' }, { transaction });
            break;
        }
        default:
            throw errorOperacion('Operación desconocida.');
    }

    await repository.actualizarReserva(id, cambios, transaction);
    await repository.crearHistorial({
        id_reserva: id, id_usuario: usuario.id_usuario, accion, descripcion, fecha_hora: ahora
    }, transaction);
    return presentarReserva(await buscarReserva(usuario, id, transaction), ahora);
});

const consultarBloques = async (usuario, { espacio, desde, hasta }, transaction) => {
    if (typeof espacio !== 'string' || !espacio || !esFecha(desde) || !esFecha(hasta) || desde > hasta) {
        throw errorOperacion('Selecciona un espacio y un intervalo de fechas válido.');
    }
    const registro = await repository.buscarEspacio(sedeDe(usuario), espacio, transaction);
    if (!registro) throw errorOperacion('Espacio no encontrado.', 404);
    return repository.listarBloques(registro.id_espacio, desde, hasta, transaction);
};

const previsualizarBloqueo = async (usuario, filtros) => {
    const bloques = await consultarBloques(usuario, filtros);
    return bloques.map((bloque) => {
        const reserva = bloque.Reserva;
        return {
            id: bloque.id_bloque,
            fecha: bloque.fecha,
            inicio: bloque.hora_inicio.slice(0, 5),
            fin: bloque.hora_fin.slice(0, 5),
            estado: bloque.estado,
            reserva: reserva && ['pendiente', 'confirmada'].includes(reserva.estado)
                ? { code: reserva.codigo_reserva, student: nombre(reserva.Usuario) }
                : null
        };
    });
};

const registrarBloqueo = (usuario, datos) => repository.sequelize.transaction(async (transaction) => {
    const motivo = typeof datos.motivo === 'string' ? datos.motivo.trim() : '';
    const { horas, desde, hasta } = datos;
    if (!motivo || motivo.length > 500 || (horas !== null && (!Array.isArray(horas) || !horas.length ||
        !horas.every((hora) => typeof hora === 'string' && /^\d{2}:\d{2}$/.test(hora))))) {
        throw errorOperacion('Indica un motivo de hasta 500 caracteres y selecciona los turnos afectados.');
    }
    if (desde < fechaLocal.format(new Date())) throw errorOperacion('El bloqueo no puede empezar en una fecha pasada.');

    const candidatos = await consultarBloques(usuario, datos, transaction);
    const ids = candidatos.filter((bloque) =>
        bloque.estado !== 'bloqueado' && (horas === null || horas.includes(bloque.hora_inicio.slice(0, 5)))
    ).map((bloque) => bloque.id_bloque);
    const turnos = (await repository.bloquearTurnos(ids, transaction)).filter((bloque) => bloque.estado !== 'bloqueado');
    if (!turnos.length) throw errorOperacion('No hay turnos habilitados para bloquear en la selección.', 409);
    const reservas = await repository.buscarReservasDeTurnos(turnos.map((bloque) => bloque.id_bloque), transaction);
    const bloqueo = await repository.crearBloqueo({
        id_espacio: turnos[0].id_espacio, id_encargado: usuario.id_usuario,
        fecha_inicio: desde, fecha_fin: hasta, motivo
    }, transaction);

    for (const turno of turnos) await turno.update({ estado: 'bloqueado' }, { transaction });

    const afectadas = reservas.filter((reserva) => ['pendiente', 'confirmada'].includes(reserva.estado));
    for (const reserva of afectadas) {
        await reserva.update({ estado: 'cancelada' }, { transaction });
        await repository.crearHistorial({
            id_reserva: reserva.id_reserva, id_usuario: usuario.id_usuario,
            accion: 'cancelacion_mantenimiento', descripcion: motivo, fecha_hora: new Date()
        }, transaction);
    }
    return { id_bloqueo: bloqueo.id_bloqueo, canceladas: afectadas.length };
});

export default {
    listarEspacios, listarReservas, obtenerReserva, registrarOperacion, previsualizarBloqueo, registrarBloqueo
};
