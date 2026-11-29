-- migrate:up
INSERT INTO bloque_horario (
    id_bloque, id_espacio, fecha, hora_inicio, hora_fin, estado
) VALUES
(1, 1, '2026-12-01', '08:00', '09:00', 'disponible'),
(2, 1, '2026-12-01', '09:00', '10:00', 'reservado'),
(3, 1, '2026-12-01', '10:00', '11:00', 'disponible'),
(4, 2, '2026-12-01', '08:00', '09:00', 'disponible'),
(5, 2, '2026-12-01', '09:00', '10:00', 'disponible'),
(6, 3, '2026-12-01', '10:00', '11:00', 'reservado'),
(7, 3, '2026-12-01', '11:00', '12:00', 'disponible'),
(8, 4, '2026-12-01', '14:00', '15:00', 'disponible'),
(9, 4, '2026-12-01', '15:00', '16:00', 'disponible'),
(10, 5, '2026-12-01', '16:00', '17:00', 'disponible');

SELECT setval(pg_get_serial_sequence('bloque_horario', 'id_bloque'), (SELECT MAX(id_bloque) FROM bloque_horario));


-- migrate:down
DELETE FROM bloque_horario;

