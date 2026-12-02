import enterpriseEspacioRepository from '../repositories/enterprise_espacio_repository.js';

const ESTADOS_BD = {
    Disponible: 'activo',
    Mantenimiento: 'mantenimiento',
    'De baja': 'baja',
    Borrador: 'borrador'
};

const ESTADOS_VISTA = {
    activo: 'Disponible',
    mantenimiento: 'Mantenimiento',
    baja: 'De baja',
    borrador: 'Borrador'
};

const TIPOS_VISTA = {
    laboratorio: 'Laboratorio de cómputo',
    sala_estudio: 'Sala de estudio grupal',
    cabina: 'Cabina de grabación'
};

function normalizarCodigo(codigo) {
    return String(codigo || '').trim().toUpperCase();
}

function serializarEspacio(registro, reservas = 0) {
    const espacio = registro.toJSON ? registro.toJSON() : registro;
    const equipamientos = espacio.Equipamientos || [];

    return {
        ...espacio,
        tipo: TIPOS_VISTA[espacio.tipo] || espacio.tipo,
        sede: espacio.sede === 'Monterrico' ? 'Campus Monterrico' : espacio.sede,
        pabellon: espacio.pabellon && !/Pabellón|Ed\.|Biblioteca/i.test(espacio.pabellon)
            ? `Pabellón ${espacio.pabellon}`
            : espacio.pabellon,
        estado: ESTADOS_VISTA[espacio.estado] || espacio.estado,
        reservas: Number(reservas || 0),
        equipamiento: equipamientos.map((item) => ({
            id: item.id_equipamiento,
            id_equipamiento: item.id_equipamiento,
            nombre: item.nombre,
            cantidad: Number(item.EspacioEquipamiento?.cantidad || 0)
        })),
        Equipamientos: undefined
    };
}

const listarEspacios = async () => {
    const [espacios, conteos] = await Promise.all([
        enterpriseEspacioRepository.listarEspacios(),
        enterpriseEspacioRepository.contarReservasVigentes()
    ]);
    const reservasPorEspacio = new Map(
        conteos.map((item) => [Number(item.id_espacio), Number(item.cantidad)])
    );

    return espacios
        .filter((espacio) => espacio.estado !== 'borrador')
        .map((espacio) => serializarEspacio(
            espacio,
            reservasPorEspacio.get(espacio.id_espacio)
        ));
};

const obtenerEspacio = async (codigo) => {
    const espacio = await enterpriseEspacioRepository.buscarPorCodigo(
        normalizarCodigo(codigo)
    );
    if (!espacio) throw new Error('Espacio no encontrado');

    const conteos = await enterpriseEspacioRepository.contarReservasVigentes();
    const conteo = conteos.find(
        (item) => Number(item.id_espacio) === Number(espacio.id_espacio)
    );
    return serializarEspacio(espacio, conteo?.cantidad);
};

const registrarEspacio = async (datos) => {
    const codigo = normalizarCodigo(datos.codigo);
    const nombre = String(datos.nombre || '').trim();
    const aforo = Number(datos.aforo);

    if (!codigo || !nombre || !datos.tipo || !datos.sede ||
        !Number.isInteger(aforo) || aforo <= 0) {
        throw new Error('Completa los campos obligatorios y usa un aforo mayor que cero');
    }
    if (String(datos.descripcion || '').length > 300) {
        throw new Error('La descripción no puede superar los 300 caracteres');
    }
    if (await enterpriseEspacioRepository.buscarPorCodigo(codigo)) {
        throw new Error('Ya existe un espacio con este código');
    }

    const creado = await enterpriseEspacioRepository.crear({
        codigo,
        nombre,
        tipo: datos.tipo,
        sede: datos.sede,
        pabellon: datos.pabellon || null,
        piso: datos.piso ? Number(datos.piso) : null,
        aforo,
        descripcion: String(datos.descripcion || '').trim() || null,
        estado: datos.es_borrador ? 'borrador' : 'activo'
    });
    return serializarEspacio(creado);
};

const listarEquipamientos = () => enterpriseEspacioRepository.listarEquipamientos();

const guardarEquipamiento = async (codigo, items) => {
    const espacio = await enterpriseEspacioRepository.buscarPorCodigo(
        normalizarCodigo(codigo)
    );
    if (!espacio) throw new Error('Espacio no encontrado');
    if (!Array.isArray(items)) throw new Error('El equipamiento debe ser una lista');

    const consolidados = new Map();
    for (const item of items) {
        const nombre = String(item.nombre || '').trim();
        const cantidad = Number(item.cantidad);
        if (!nombre || !Number.isInteger(cantidad) || cantidad <= 0) {
            throw new Error('Cada equipo debe tener nombre y una cantidad mayor que cero');
        }
        consolidados.set(nombre, (consolidados.get(nombre) || 0) + cantidad);
    }

    await enterpriseEspacioRepository.reemplazarEquipamiento(
        espacio.id_espacio,
        [...consolidados].map(([nombre, cantidad]) => ({ nombre, cantidad }))
    );
    return obtenerEspacio(codigo);
};

const listarHorarios = async (codigo) => {
    const espacio = await enterpriseEspacioRepository.buscarPorCodigo(
        normalizarCodigo(codigo)
    );
    if (!espacio) throw new Error('Espacio no encontrado');
    return enterpriseEspacioRepository.listarHorarios(espacio.id_espacio);
};

const guardarHorarios = async (codigo, horarios) => {
    const espacio = await enterpriseEspacioRepository.buscarPorCodigo(
        normalizarCodigo(codigo)
    );
    if (!espacio) throw new Error('Espacio no encontrado');
    if (!Array.isArray(horarios)) throw new Error('Los horarios deben ser una lista');

    const dias = new Set();
    const activos = horarios.filter((horario) => horario.activo !== false);
    for (const horario of activos) {
        const dia = Number(horario.dia_semana);
        const duracion = Number(horario.duracion_bloque);
        if (dia < 1 || dia > 7 || dias.has(dia) ||
            !horario.hora_apertura || !horario.hora_cierre ||
            horario.hora_apertura >= horario.hora_cierre ||
            !Number.isInteger(duracion) || duracion <= 0) {
            throw new Error('Revisa los días, horas y duración de los horarios activos');
        }
        dias.add(dia);
    }

    return enterpriseEspacioRepository.reemplazarHorarios(
        espacio.id_espacio,
        activos.map((horario) => ({
            dia_semana: Number(horario.dia_semana),
            hora_apertura: horario.hora_apertura,
            hora_cierre: horario.hora_cierre,
            duracion_bloque: Number(horario.duracion_bloque),
            activo: true
        }))
    );
};

const cambiarEstado = async (codigo, datos, idUsuario) => {
    const espacio = await enterpriseEspacioRepository.buscarPorCodigo(
        normalizarCodigo(codigo)
    );
    if (!espacio) throw new Error('Espacio no encontrado');

    const estado = ESTADOS_BD[datos.estado];
    const motivo = String(datos.motivo || '').trim();
    if (!estado) throw new Error('El estado seleccionado no es válido');
    if (!motivo) throw new Error('El motivo es obligatorio para cambiar el estado');

    const resultado = await enterpriseEspacioRepository.cambiarEstado(
        espacio,
        estado,
        motivo,
        idUsuario
    );
    return {
        espacio: serializarEspacio(resultado.espacio),
        reservas_canceladas: resultado.reservasCanceladas
    };
};

export default {
    listarEspacios,
    obtenerEspacio,
    registrarEspacio,
    listarEquipamientos,
    guardarEquipamiento,
    listarHorarios,
    guardarHorarios,
    cambiarEstado
};
