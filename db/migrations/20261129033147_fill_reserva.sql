-- migrate:up
INSERT INTO reserva (
    id_reserva, id_usuario, id_bloque, codigo_reserva,
    motivo, cantidad_asistentes, estado, fecha_creacion, hora_llegada
) VALUES
(1, 1, 2, 'RES-2026-0001', 'Trabajo grupal de programación',
 3, 'confirmada', '2026-11-28 10:00:00', NULL),
(2, 2, 6, 'RES-2026-0002', 'Preparación de exposición',
 4, 'confirmada', '2026-11-28 11:00:00', NULL);

SELECT setval(pg_get_serial_sequence('reserva', 'id_reserva'), (SELECT MAX(id_reserva) FROM reserva));


-- migrate:down
DELETE FROM reserva;

