// src/pages/reservas/reservasApi.js
// Cliente HTTP de HU-4 (reservas del estudiante).

const BASE = '/api/v1';

async function peticion(ruta, opciones = {}) {
    const respuesta = await fetch(`${BASE}${ruta}`, {
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        ...opciones
    });

    let datos = null;

    try {
        datos = await respuesta.json();
    } catch {
        datos = null;
    }

    if (!respuesta.ok) {
        const error = new Error(
            datos?.error || datos?.message || 'No se pudo completar la solicitud'
        );
        error.status = respuesta.status;
        throw error;
    }

    return datos;
}

const aQuery = (parametros = {}) => {
    const query = new URLSearchParams();

    Object.entries(parametros).forEach(([clave, valor]) => {
        if (valor !== undefined && valor !== null && String(valor).trim() !== '') {
            query.set(clave, valor);
        }
    });

    const texto = query.toString();
    return texto ? `?${texto}` : '';
};

export const reservasApi = {
    listar: (filtros) => peticion(`/mis-reservas${aQuery(filtros)}`),
    historial: (filtros) => peticion(`/mis-reservas/historial${aQuery(filtros)}`),
    resumen: () => peticion('/mis-reservas/resumen'),
    detalle: (id) => peticion(`/mis-reservas/${id}`),
    crear: (datos) => peticion('/mis-reservas', {
        method: 'POST',
        body: JSON.stringify(datos)
    }),
    cancelar: (id, motivo) => peticion(`/mis-reservas/${id}/cancelar`, {
        method: 'POST',
        body: JSON.stringify({ motivo })
    }),
    bloquesDisponibles: (filtros) => peticion(`/bloques-disponibles${aQuery(filtros)}`),
    espacios: () => peticion('/espacios'),
    buscarUsuarios: (texto) => peticion(`/usuarios/buscar${aQuery({ q: texto })}`)
};

// =====================================================
// Presentación
// =====================================================

export const ETIQUETAS_ESTADO = {
    pendiente: 'Pendiente',
    confirmada: 'Confirmada',
    en_curso: 'En curso',
    atendida: 'Completada',
    inasistencia: 'Inasistencia',
    cancelada: 'Cancelada'
};

export const CLASES_BADGE = {
    pendiente: 'badge-pendiente',
    confirmada: 'badge-confirmada',
    en_curso: 'badge-en-curso',
    atendida: 'badge-atendida',
    inasistencia: 'badge-inasistencia',
    cancelada: 'badge-cancelada'
};

export const OPCIONES_ESTADO = [
    { valor: '', etiqueta: 'Todos' },
    { valor: 'confirmada', etiqueta: 'Confirmada' },
    { valor: 'en_curso', etiqueta: 'En curso' },
    { valor: 'atendida', etiqueta: 'Atendida' },
    { valor: 'inasistencia', etiqueta: 'Inasistencia' },
    { valor: 'cancelada', etiqueta: 'Cancelada' }
];

export const etiquetaEstado = (estado) =>
    ETIQUETAS_ESTADO[estado] || estado || 'Sin estado';

export const claseBadge = (estado) =>
    CLASES_BADGE[estado] || 'bg-secondary text-white';

export function formatearFecha(fecha) {
    if (!fecha) return '—';

    const [anio, mes, dia] = String(fecha).slice(0, 10).split('-');
    if (!anio || !mes || !dia) return String(fecha);

    return `${dia}/${mes}/${anio}`;
}

export function formatearHora(hora) {
    return String(hora || '').slice(0, 5);
}

export function formatearRangoHoras(inicio, fin) {
    if (!inicio && !fin) return '—';
    return `${formatearHora(inicio)} – ${formatearHora(fin)}`;
}

export function formatearFechaHora(valor) {
    if (!valor) return '—';

    const fecha = new Date(valor);
    if (Number.isNaN(fecha.getTime())) return String(valor);

    return fecha.toLocaleString('es-PE', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

export function hoyIso() {
    const hoy = new Date();
    const mes = String(hoy.getMonth() + 1).padStart(2, '0');
    const dia = String(hoy.getDate()).padStart(2, '0');
    return `${hoy.getFullYear()}-${mes}-${dia}`;
}

export default reservasApi;
