-- migrate:up
INSERT INTO historial_reserva (
    id_historial, id_reserva, id_usuario, accion, fecha_hora, descripcion
) VALUES
(1, 1, 1, 'creacion', '2026-11-28 10:00:00', 'El estudiante creó la reserva.'),
(2, 2, 2, 'creacion', '2026-11-28 11:00:00', 'El estudiante creó la reserva.'),
(3, 1, 4, 'validacion', '2026-11-28 12:00:00', 'El encargado revisó la reserva.');

SELECT setval(pg_get_serial_sequence('historial_reserva', 'id_historial'), (SELECT MAX(id_historial) FROM historial_reserva));


-- migrate:down
DELETE FROM historial_reserva;

