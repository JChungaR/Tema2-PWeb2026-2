-- migrate:up
INSERT INTO incidencia (
    id_incidencia, id_espacio, id_usuario_reporta, codigo,
    tipo, descripcion, fecha_detectada, id_bloque,
    estado, fecha_solucion, descripcion_solucion
) VALUES
(1, 1, 4, 'INC-2026-0001', 'equipamiento',
 'Una computadora presenta problemas al encender.',
 '2026-11-28 09:00:00', 1, 'pendiente', NULL, NULL),
(2, 3, 1, 'INC-2026-0002', 'infraestructura',
 'Se detectó una falla en una toma de corriente.',
 '2026-11-28 13:00:00', NULL, 'en_revision', NULL, NULL);

SELECT setval(pg_get_serial_sequence('incidencia', 'id_incidencia'), (SELECT MAX(id_incidencia) FROM incidencia));


-- migrate:down
DELETE FROM incidencia;

