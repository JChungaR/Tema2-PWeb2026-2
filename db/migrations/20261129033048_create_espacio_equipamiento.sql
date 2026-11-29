-- migrate:up
CREATE TABLE espacio_equipamiento (
    id_espacio INT NOT NULL REFERENCES espacio(id_espacio)
        ON DELETE CASCADE,
    id_equipamiento INT NOT NULL REFERENCES equipamiento(id_equipamiento)
        ON DELETE CASCADE,
    cantidad INT NOT NULL DEFAULT 1,

    PRIMARY KEY (id_espacio, id_equipamiento),
    CONSTRAINT chk_espacio_equipo_cantidad CHECK (cantidad >= 0)
);

-- migrate:down

DROP TABLE IF EXISTS espacio_equipamiento CASCADE;