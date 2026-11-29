-- migrate:up
CREATE TABLE incidencia_equipamiento (
    id_incidencia INT NOT NULL REFERENCES incidencia(id_incidencia)
        ON DELETE CASCADE,
    id_equipamiento INT NOT NULL REFERENCES equipamiento(id_equipamiento),
    cantidad_afectada INT NOT NULL DEFAULT 1,
    detalle VARCHAR(500),

    PRIMARY KEY (id_incidencia, id_equipamiento),

    CONSTRAINT chk_incidencia_equipo_cantidad
        CHECK (cantidad_afectada >= 0)
);

-- migrate:down
DROP TABLE IF EXISTS incidencia_equipamiento CASCADE;
