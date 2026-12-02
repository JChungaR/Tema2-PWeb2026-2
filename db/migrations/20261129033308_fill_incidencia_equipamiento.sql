-- migrate:up
INSERT INTO incidencia_equipamiento (
    id_incidencia, id_equipamiento, cantidad_afectada, detalle
) VALUES
(1, 1, 1, 'Una computadora no enciende.');

-- migrate:down
DELETE FROM incidencia_equipamiento;
