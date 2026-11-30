import { sequelize as db } from '../models/index.js';
import reservaRepository from '../repositories/reserva_repository.js';
import bloqueRepository from '../repositories/bloque_horario_repository.js';
import historialRepository from '../repositories/historial_reserva_repository.js';
import invitadoRepository from '../repositories/invitado_reserva_repository.js';
import usuarioRepository from '../repositories/usuario_repository.js';

// =====================================================
// CONFIGURACIÓN DE NEGOCIO (HU-4)
// =====================================================

const numeroEnv = (valor, porDefecto) => {
    const numero = Number(valor);
    return Number.isFinite(numero) && numero >= 0 ? numero : porDefecto;
};

const LIMITE_HORAS_SEMANALES = numeroEnv(
    process.env.RESERVA_LIMITE_HORAS_SEMANALES,
    8
);

const VENTANA_CANCELACION_HORAS = numeroEnv(
    process.env.RESERVA_VENTANA_CANCELACION_HORAS,
    2
);

const ESTADOS_VISUALES = [
    'pendiente', 'confirmada', 'en_curso', 'atendida', 'inasistencia', 'cancelada'
];

// =====================================================
// HELPERS
// =====================================================

const crearError = (mensaje, status = 400) => {
    const error = new Error(mensaje);
    error.status = status;
    return error;
};

const aMinutos = (hora) => {
    const [horas, minutos] = String(hora || '0:0').split(':').map(Number);
    return (horas || 0) * 60 + (minutos || 0);
};

const aHoraCorta = (hora) => String(hora || '').slice(0, 5);

const aFechaHora = (fecha, hora) => {
    if (!fecha) return null;

    const fechaCorta = String(fecha).slice(0, 10);
    const horaCompleta = String(hora || '00:00').length === 5
        ? `${hora}:00`
        : String(hora);

    const valor = new Date(`${fechaCorta}T${horaCompleta}`);
    return Number.isNaN(valor.getTime()) ? null : valor;
};

const aFechaIso = (fecha) => {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
};

const duracionHoras = (bloque) => {
    if (!bloque) return 0;
    return Math.max(
        0,
        (aMinutos(bloque.hora_fin) - aMinutos(bloque.hora_inicio)) / 60
    );
};

const horasHastaInicio = (bloque) => {
    const inicio = aFechaHora(bloque?.fecha, bloque?.hora_inicio);
    if (!inicio) return null;
    return (inicio.getTime() - Date.now()) / (1000 * 60 * 60);
};

const redondear = (numero) => Math.round(numero * 100) / 100;

const seSolapan = (inicioA, finA, inicioB, finB) =>
    aMinutos(inicioA) < aMinutos(finB) && aMinutos(inicioB) < aMinutos(finA);

/**
 * Semana de lunes a domingo que contiene la fecha indicada.
 */
const rangoSemana = (fecha) => {
    const base = aFechaHora(fecha, '00:00:00') || new Date();
    const diaSemana = (base.getDay() + 6) % 7; // 0 = lunes

    const inicio = new Date(base);
    inicio.setDate(base.getDate() - diaSemana);

    const fin = new Date(inicio);
    fin.setDate(inicio.getDate() + 6);

    return { desde: aFechaIso(inicio), hasta: aFechaIso(fin) };
};

/**
 * Estado "real" de la reserva combinando la BD con las fechas del bloque.
 */
const calcularEstado = (reserva, ahora = new Date()) => {
    const estado = String(reserva.estado || '').toLowerCase();

    if (estado === 'cancelada') return 'cancelada';
    if (reserva.hora_llegada) return 'atendida';

    const bloque = reserva.BloqueHorario;

    if (!bloque) return estado === 'pendiente' ? 'pendiente' : 'confirmada';

    const inicio = aFechaHora(bloque.fecha, bloque.hora_inicio);
    const fin = aFechaHora(bloque.fecha, bloque.hora_fin);

    if (!inicio || !fin) return estado === 'pendiente' ? 'pendiente' : 'confirmada';

    if (ahora >= fin) return 'inasistencia';
    if (ahora >= inicio) return 'en_curso';

    return estado === 'pendiente' ? 'pendiente' : 'confirmada';
};

const puedeCancelarse = (reserva, estado, horas) => {
    if (!['confirmada', 'pendiente'].includes(estado)) return false;
    if (horas === null) return false;
    return horas >= VENTANA_CANCELACION_HORAS;
};

const construirUbicacion = (espacio) => {
    if (!espacio) return '';

    return [
        espacio.sede,
        espacio.pabellon ? `Pabellón ${espacio.pabellon}` : null,
        espacio.piso ? `piso ${espacio.piso}` : null
    ].filter(Boolean).join(', ');
};

const formatearReserva = (reserva) => {
    const bloque = reserva.BloqueHorario || {};
    const espacio = bloque.Espacio || null;
    const estado = calcularEstado(reserva);
    const horas = horasHastaInicio(bloque);

    const invitados = (Array.isArray(reserva.invitados) ? reserva.invitados : [])
        .map((invitado) => ({
            id_usuario: invitado.id_usuario,
            nombre: `${invitado.nombres || ''} ${invitado.apellidos || ''}`.trim(),
            correo: invitado.correo
        }));

    const historial = (Array.isArray(reserva.HistorialReservas)
        ? reserva.HistorialReservas
        : []
    )
        .slice()
        .sort((a, b) => new Date(a.fecha_hora) - new Date(b.fecha_hora))
        .map((item) => ({
            id: item.id_historial,
            accion: item.accion,
            fecha_hora: item.fecha_hora,
            descripcion: item.descripcion,
            usuario: item.Usuario
                ? `${item.Usuario.nombres || ''} ${item.Usuario.apellidos || ''}`.trim()
                : null
        }));

    return {
        id: reserva.id_reserva,
        codigo: reserva.codigo_reserva,
        estado,
        estado_bd: reserva.estado,
        motivo: reserva.motivo,
        cantidad_asistentes: reserva.cantidad_asistentes,
        fecha: bloque.fecha || null,
        hora_inicio: aHoraCorta(bloque.hora_inicio),
        hora_fin: aHoraCorta(bloque.hora_fin),
        titulo: espacio?.nombre || 'Espacio',
        espacio: espacio ? {
            id_espacio: espacio.id_espacio,
            codigo: espacio.codigo,
            nombre: espacio.nombre,
            tipo: espacio.tipo,
            sede: espacio.sede,
            pabellon: espacio.pabellon,
            piso: espacio.piso,
            aforo: espacio.aforo
        } : null,
        ubicacion: construirUbicacion(espacio),
        invitados,
        invitados_count: invitados.length,
        historial,
        permitir_cancelar: puedeCancelarse(reserva, estado, horas),
        horas_para_inicio: horas === null ? null : redondear(horas),
        ventana_cancelacion_horas: VENTANA_CANCELACION_HORAS,
        fecha_creacion: reserva.fecha_creacion,
        hora_llegada: reserva.hora_llegada
    };
};

const generarCodigoReserva = async () => {
    const anio = new Date().getFullYear();
    const ultimo = await reservaRepository.buscarUltimoCodigo(anio);

    let correlativo = 1;

    if (ultimo?.codigo_reserva) {
        const partes = ultimo.codigo_reserva.split('-');
        const numero = parseInt(partes[partes.length - 1], 10);
        if (Number.isFinite(numero)) correlativo = numero + 1;
    }

    if (correlativo > 9999) {
        throw crearError('Se agotaron los códigos de reserva para este año', 409);
    }

    return `RES-${anio}-${String(correlativo).padStart(4, '0')}`;
};

/**
 * Normaliza y resuelve los invitados (ids o correos) a usuarios existentes.
 */
const resolverInvitados = async (invitados, id_usuario) => {
    if (invitados === undefined || invitados === null) return [];

    if (!Array.isArray(invitados)) {
        throw crearError('El formato de invitados no es válido', 400);
    }

    const ids = new Set();
    const correos = [];
    const noEncontrados = [];

    for (const invitado of invitados) {
        if (typeof invitado === 'number' || /^\d+$/.test(String(invitado))) {
            ids.add(Number(invitado));
            continue;
        }

        if (typeof invitado === 'string') {
            if (!invitado.includes('@')) {
                throw crearError('Cada invitado debe ser un id o un correo válido', 400);
            }
            correos.push(invitado.trim().toLowerCase());
            continue;
        }

        if (invitado && typeof invitado === 'object') {
            const id = invitado.id_usuario ?? invitado.id;
            const correo = invitado.correo ?? invitado.email;

            if (id) {
                ids.add(Number(id));
                continue;
            }

            if (correo) {
                correos.push(String(correo).trim().toLowerCase());
                continue;
            }
        }

        throw crearError(
            'Cada invitado debe indicar un id_usuario o un correo',
            400
        );
    }

    const encontrados = [];

    for (const correo of correos) {
        const usuario = await usuarioRepository.buscarPorCorreo(correo);

        if (!usuario) {
            noEncontrados.push(correo);
            continue;
        }

        ids.add(usuario.id_usuario);
    }

    if (noEncontrados.length) {
        throw crearError(
            `No existen usuarios registrados con: ${noEncontrados.join(', ')}`,
            400
        );
    }

    if (!ids.size) return [];

    if (ids.has(Number(id_usuario))) {
        throw crearError('No puedes invitarte a ti mismo a la reserva', 400);
    }

    const usuarios = await usuarioRepository.buscarPorIds([...ids]);

    if (usuarios.length !== ids.size) {
        const encontradosIds = new Set(usuarios.map((u) => u.id_usuario));
        const faltantes = [...ids].filter((id) => !encontradosIds.has(id));
        throw crearError(
            `No existen usuarios con id: ${faltantes.join(', ')}`,
            400
        );
    }

    return usuarios;
};

// =====================================================
// HU-4 · MIS RESERVAS
// =====================================================

const listarMisReservas = async (id_usuario, filtros = {}) => {
    if (!id_usuario) {
        throw crearError('No se pudo identificar al usuario de la sesión', 401);
    }

    const {
        estado = '',
        desde = '',
        hasta = '',
        q = '',
        historial = ''
    } = filtros;

    const reservas = await reservaRepository.listarPorUsuarioConFiltros({
        id_usuario,
        desde: desde || undefined,
        hasta: hasta || undefined,
        q: String(q || '').trim() || undefined
    });

    const ahora = new Date();
    const estadoBuscado = String(estado || '').trim().toLowerCase();
    const soloHistorial = ['1', 'true', 'si', 'sí'].includes(
        String(historial).toLowerCase()
    );

    return reservas
        .map(formatearReserva)
        .filter((reserva) => {
            if (estadoBuscado && estadoBuscado !== 'todos' && estadoBuscado !== 'todas') {
                if (!ESTADOS_VISUALES.includes(estadoBuscado)) return false;
                if (reserva.estado !== estadoBuscado) return false;
            }

            if (!soloHistorial) return true;

            const fin = aFechaHora(reserva.fecha, reserva.hora_fin);
            return fin ? fin < ahora : false;
        })
        .sort((a, b) => {
            const claveA = `${a.fecha || ''}T${a.hora_inicio || ''}`;
            const claveB = `${b.fecha || ''}T${b.hora_inicio || ''}`;
            return claveA.localeCompare(claveB);
        });
};

const listarMiHistorial = async (id_usuario, filtros = {}) => {
    const reservas = await listarMisReservas(id_usuario, filtros);
    const ahora = new Date();

    return reservas
        .filter((reserva) => {
            const fin = aFechaHora(reserva.fecha, reserva.hora_fin);
            return fin ? fin < ahora : reserva.estado === 'cancelada';
        })
        .sort((a, b) => {
            const claveA = `${a.fecha || ''}T${a.hora_inicio || ''}`;
            const claveB = `${b.fecha || ''}T${b.hora_inicio || ''}`;
            return claveB.localeCompare(claveA);
        });
};

const obtenerMiReserva = async (id, id_usuario) => {
    const reserva = await reservaRepository.buscarDetallePorId(id);

    if (!reserva) {
        throw crearError('Reserva no encontrada', 404);
    }

    if (Number(reserva.id_usuario) !== Number(id_usuario)) {
        throw crearError('No tienes permiso para ver esta reserva', 403);
    }

    return formatearReserva(reserva);
};

const obtenerMiResumen = async (id_usuario) => {
    if (!id_usuario) {
        throw crearError('No se pudo identificar al usuario de la sesión', 401);
    }

    const hoy = aFechaIso(new Date());
    const { desde, hasta } = rangoSemana(hoy);

    const [usuario, deLaSemana, activas] = await Promise.all([
        usuarioRepository.buscarPorId(id_usuario),
        reservaRepository.listarActivasPorUsuarioEnRango(id_usuario, desde, hasta),
        reservaRepository.listarPorUsuarioConFiltros({ id_usuario })
    ]);

    const horasUsadas = deLaSemana.reduce(
        (total, reserva) => total + duracionHoras(reserva.BloqueHorario),
        0
    );

    const reservasActivas = activas.filter(
        (reserva) => !['cancelada', 'atendida', 'inasistencia'].includes(
            calcularEstado(reserva)
        )
    );

    return {
        limite_horas_semanales: LIMITE_HORAS_SEMANALES,
        horas_usadas_semana: redondear(horasUsadas),
        horas_disponibles_semana: redondear(
            Math.max(0, LIMITE_HORAS_SEMANALES - horasUsadas)
        ),
        semana: { desde, hasta },
        inasistencias: usuario?.inasistencias ?? 0,
        reservas_activas: reservasActivas.length,
        ventana_cancelacion_horas: VENTANA_CANCELACION_HORAS
    };
};

const crearReservaDeUsuario = async ({
    id_usuario,
    id_bloque,
    motivo,
    cantidad_asistentes,
    invitados
}) => {
    if (!id_usuario) {
        throw crearError('No se pudo identificar al usuario de la sesión', 401);
    }

    if (!id_bloque) {
        throw crearError('Selecciona un bloque horario', 400);
    }

    const motivoLimpio = String(motivo || '').trim();

    if (motivoLimpio.length < 5) {
        throw crearError('Indica el motivo de la reserva (mínimo 5 caracteres)', 400);
    }

    if (motivoLimpio.length > 500) {
        throw crearError('El motivo no puede superar los 500 caracteres', 400);
    }

    const asistentes = Number(cantidad_asistentes);

    if (!Number.isInteger(asistentes) || asistentes <= 0) {
        throw crearError('La cantidad de asistentes debe ser un número mayor a 0', 400);
    }

    const bloque = await bloqueRepository.buscarPorId(id_bloque);

    if (!bloque) {
        throw crearError('El bloque horario no existe', 404);
    }

    const espacio = bloque.Espacio;

    if (!espacio) {
        throw crearError('El bloque no tiene un espacio asociado', 409);
    }

    if (String(espacio.estado || '').toLowerCase() !== 'activo') {
        throw crearError('El espacio no está habilitado para reservas', 409);
    }

    if (asistentes > espacio.aforo) {
        throw crearError(
            `La cantidad de asistentes (${asistentes}) supera el aforo de ${espacio.nombre} (${espacio.aforo})`,
            400
        );
    }

    if (String(bloque.estado || '').toLowerCase() !== 'disponible') {
        throw crearError('El bloque horario ya no está disponible', 409);
    }

    const invitadosResueltos = await resolverInvitados(invitados, id_usuario);

    if (1 + invitadosResueltos.length > asistentes) {
        throw crearError(
            `Los invitados (${invitadosResueltos.length}) no caben en la cantidad de asistentes declarada (${asistentes}); recuerda incluirte en el conteo`,
            400
        );
    }

    const reservaDelBloque = await reservaRepository.buscarPorBloque(id_bloque);

    if (reservaDelBloque && reservaDelBloque.estado !== 'cancelada') {
        throw crearError('El bloque horario ya tiene una reserva activa', 409);
    }

    // Solapamiento con otras reservas del mismo espacio y fecha
    const reservasDelEspacio = await reservaRepository
        .listarActivasPorEspacioYFecha(espacio.id_espacio, bloque.fecha);

    const choqueEspacio = reservasDelEspacio.find((reserva) =>
        seSolapan(
            bloque.hora_inicio, bloque.hora_fin,
            reserva.BloqueHorario.hora_inicio, reserva.BloqueHorario.hora_fin
        )
    );

    if (choqueEspacio) {
        throw crearError(
            `El horario se cruza con otra reserva del espacio (${choqueEspacio.codigo_reserva}, ${aHoraCorta(choqueEspacio.BloqueHorario.hora_inicio)}–${aHoraCorta(choqueEspacio.BloqueHorario.hora_fin)})`,
            409
        );
    }

    // Solapamiento con las propias reservas del usuario (cualquier espacio)
    const reservasDelUsuario = await reservaRepository
        .listarActivasPorUsuarioYFecha(id_usuario, bloque.fecha);

    const choquePropio = reservasDelUsuario.find((reserva) =>
        seSolapan(
            bloque.hora_inicio, bloque.hora_fin,
            reserva.BloqueHorario.hora_inicio, reserva.BloqueHorario.hora_fin
        )
    );

    if (choquePropio) {
        throw crearError(
            `Ya tienes una reserva en ese horario (${choquePropio.codigo_reserva}, ${aHoraCorta(choquePropio.BloqueHorario.hora_inicio)}–${aHoraCorta(choquePropio.BloqueHorario.hora_fin)})`,
            409
        );
    }

    // Tope semanal de horas
    const { desde, hasta } = rangoSemana(bloque.fecha);
    const reservasSemana = await reservaRepository
        .listarActivasPorUsuarioEnRango(id_usuario, desde, hasta);

    const horasUsadas = reservasSemana.reduce(
        (total, reserva) => total + duracionHoras(reserva.BloqueHorario),
        0
    );

    const horasSolicitadas = duracionHoras(bloque);

    if (horasUsadas + horasSolicitadas > LIMITE_HORAS_SEMANALES) {
        throw crearError(
            `Superas el tope de ${LIMITE_HORAS_SEMANALES} horas semanales. Tienes ${redondear(horasUsadas)} h reservadas y este bloque suma ${redondear(horasSolicitadas)} h.`,
            409
        );
    }

    const codigo_reserva = await generarCodigoReserva();

    const creada = await db.transaction(async (transaction) => {
        const reserva = await reservaRepository.crear({
            id_usuario,
            id_bloque,
            codigo_reserva,
            motivo: motivoLimpio,
            cantidad_asistentes: asistentes,
            estado: 'confirmada'
        }, { transaction });

        for (const invitado of invitadosResueltos) {
            await invitadoRepository.crear({
                id_reserva: reserva.id_reserva,
                id_usuario: invitado.id_usuario
            }, { transaction });
        }

        await bloqueRepository.actualizar(
            id_bloque,
            { estado: 'reservado' },
            { transaction }
        );

        await historialRepository.crear({
            id_reserva: reserva.id_reserva,
            id_usuario,
            accion: 'creacion',
            fecha_hora: new Date(),
            descripcion: invitadosResueltos.length
                ? `Reserva creada con ${invitadosResueltos.length} invitado(s).`
                : 'Reserva creada por el estudiante.'
        }, { transaction });

        return reserva;
    });

    return obtenerMiReserva(creada.id_reserva, id_usuario);
};

const cancelarMiReserva = async (id, id_usuario, motivo = '') => {
    if (!id_usuario) {
        throw crearError('No se pudo identificar al usuario de la sesión', 401);
    }

    const reserva = await reservaRepository.buscarDetallePorId(id);

    if (!reserva) {
        throw crearError('Reserva no encontrada', 404);
    }

    if (Number(reserva.id_usuario) !== Number(id_usuario)) {
        throw crearError('No puedes cancelar una reserva de otro usuario', 403);
    }

    const estado = calcularEstado(reserva);

    if (estado === 'cancelada') {
        throw crearError('La reserva ya está cancelada', 409);
    }

    if (estado === 'atendida') {
        throw crearError('La reserva ya fue atendida y no puede cancelarse', 409);
    }

    if (estado === 'inasistencia') {
        throw crearError('La reserva ya finalizó como inasistencia', 409);
    }

    if (estado === 'en_curso') {
        throw crearError('La reserva ya comenzó y no puede cancelarse', 409);
    }

    const horas = horasHastaInicio(reserva.BloqueHorario);

    if (horas === null || horas < VENTANA_CANCELACION_HORAS) {
        const restantes = horas === null ? 'desconocido' : `${redondear(Math.max(0, horas))} h`;
        throw crearError(
            `Solo puedes cancelar con al menos ${VENTANA_CANCELACION_HORAS} h de anticipación. Tiempo restante: ${restantes}.`,
            409
        );
    }

    const motivoLimpio = String(motivo || '').trim().slice(0, 500);

    await db.transaction(async (transaction) => {
        await reservaRepository.actualizar(
            id,
            { estado: 'cancelada' },
            { transaction }
        );

        await bloqueRepository.actualizar(
            reserva.id_bloque,
            { estado: 'disponible' },
            { transaction }
        );

        await historialRepository.crear({
            id_reserva: id,
            id_usuario,
            accion: 'cancelacion',
            fecha_hora: new Date(),
            descripcion: motivoLimpio
                ? `Reserva cancelada. Motivo: ${motivoLimpio}`
                : 'Reserva cancelada por el estudiante.'
        }, { transaction });
    });

    return obtenerMiReserva(id, id_usuario);
};

// =====================================================
// API ADMINISTRATIVA (compatibilidad existente)
// =====================================================

const listarReservas = () => reservaRepository.listar();
const obtenerReserva = (id) => reservaRepository.buscarPorId(id);
const listarReservasDeUsuario = (id) =>
    reservaRepository.buscarPorUsuario(id);

const registrarReserva = async (datos) => {
    if (!datos.id_usuario || !datos.id_bloque ||
        !datos.codigo_reserva || !datos.motivo ||
        !datos.cantidad_asistentes) {
        throw new Error('Completa los datos de la reserva');
    }

    const bloque = await bloqueRepository.buscarPorId(datos.id_bloque);

    if (!bloque) throw new Error('El bloque no existe');
    if (bloque.estado !== 'disponible') {
        throw new Error('El bloque no está disponible');
    }

    const reservaExistente = await reservaRepository.buscarPorCodigo(
        datos.codigo_reserva
    );

    if (reservaExistente) {
        throw new Error('El código de reserva ya existe');
    }

    const reserva = await reservaRepository.crear({
        ...datos,
        estado: 'confirmada'
    });

    await bloqueRepository.actualizar(datos.id_bloque, {
        estado: 'reservado'
    });

    await historialRepository.crear({
        id_reserva: reserva.id_reserva,
        id_usuario: datos.id_usuario,
        accion: 'creacion',
        fecha_hora: new Date(),
        descripcion: 'Se creó la reserva.'
    });

    return reserva;
};

const actualizarReserva = async (id, datos) => {
    const reservaAnterior = await reservaRepository.buscarPorId(id);
    if (!reservaAnterior) throw new Error('Reserva no encontrada');

    const reserva = await reservaRepository.actualizar(id, datos);
    return reserva;
};

const cancelarReserva = async (id, id_usuario) => {
    const reserva = await reservaRepository.buscarPorId(id);

    if (!reserva) throw new Error('Reserva no encontrada');

    if (reserva.estado === 'cancelada') {
        throw new Error('La reserva ya está cancelada');
    }

    await reservaRepository.actualizar(id, { estado: 'cancelada' });

    await bloqueRepository.actualizar(reserva.id_bloque, {
        estado: 'disponible'
    });

    await historialRepository.crear({
        id_reserva: id,
        id_usuario,
        accion: 'cancelacion',
        fecha_hora: new Date(),
        descripcion: 'Se canceló la reserva.'
    });

    return true;
};

const eliminarReserva = async (id) => {
    const eliminado = await reservaRepository.eliminar(id);
    if (!eliminado) throw new Error('Reserva no encontrada');
    return eliminado;
};

export {
    LIMITE_HORAS_SEMANALES,
    VENTANA_CANCELACION_HORAS
};

export default {
    // HU-4
    listarMisReservas,
    listarMiHistorial,
    obtenerMiReserva,
    obtenerMiResumen,
    crearReservaDeUsuario,
    cancelarMiReserva,
    // Compatibilidad
    listarReservas, obtenerReserva, listarReservasDeUsuario,
    registrarReserva, actualizarReserva, cancelarReserva, eliminarReserva
};
