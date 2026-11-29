-- migrate:up
INSERT INTO horario_atencion (
    id_horario, id_espacio, dia_semana,
    hora_apertura, hora_cierre, duracion_bloque, activo
) VALUES
(1, 1, 1, '07:00', '22:00', 60, TRUE),
(2, 1, 2, '07:00', '22:00', 60, TRUE),
(3, 1, 3, '07:00', '22:00', 60, TRUE),
(4, 1, 4, '07:00', '22:00', 60, TRUE),
(5, 1, 5, '07:00', '22:00', 60, TRUE),
(6, 2, 1, '07:00', '22:00', 60, TRUE),
(7, 2, 2, '07:00', '22:00', 60, TRUE),
(8, 2, 3, '07:00', '22:00', 60, TRUE),
(9, 2, 4, '07:00', '22:00', 60, TRUE),
(10, 2, 5, '07:00', '22:00', 60, TRUE),
(11, 3, 1, '08:00', '20:00', 60, TRUE),
(12, 3, 2, '08:00', '20:00', 60, TRUE),
(13, 3, 3, '08:00', '20:00', 60, TRUE),
(14, 3, 4, '08:00', '20:00', 60, TRUE),
(15, 3, 5, '08:00', '20:00', 60, TRUE),
(16, 4, 1, '08:00', '20:00', 60, TRUE),
(17, 4, 2, '08:00', '20:00', 60, TRUE),
(18, 4, 3, '08:00', '20:00', 60, TRUE),
(19, 4, 4, '08:00', '20:00', 60, TRUE),
(20, 4, 5, '08:00', '20:00', 60, TRUE),
(21, 5, 1, '08:00', '20:00', 60, TRUE),
(22, 5, 2, '08:00', '20:00', 60, TRUE),
(23, 5, 3, '08:00', '20:00', 60, TRUE),
(24, 5, 4, '08:00', '20:00', 60, TRUE),
(25, 5, 5, '08:00', '20:00', 60, TRUE);

SELECT setval(pg_get_serial_sequence('horario_atencion', 'id_horario'), (SELECT MAX(id_horario) FROM horario_atencion));


-- migrate:down
DELETE FROM horario_atencion;

