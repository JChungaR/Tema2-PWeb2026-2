-- migrate:up
INSERT INTO seguimiento_incidencia (
    id_seguimiento, id_incidencia, id_usuario, comentario, fecha_hora
) VALUES
(1, 1, 4, 'Se registró la incidencia y se derivó al área técnica.',
 '2026-11-28 09:30:00'),
(2, 2, 5, 'Se programará una inspección de la toma de corriente.',
 '2026-11-28 14:00:00');

SELECT setval(pg_get_serial_sequence('seguimiento_incidencia', 'id_seguimiento'), (SELECT MAX(id_seguimiento) FROM seguimiento_incidencia));


-- migrate:down
DELETE FROM seguimiento_incidencia;

