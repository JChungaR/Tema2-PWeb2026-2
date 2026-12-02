-- migrate:up
CREATE TABLE bloque_horario (
    id_bloque SERIAL PRIMARY KEY,
    id_espacio INT NOT NULL REFERENCES espacio(id_espacio)
        ON DELETE CASCADE,
    fecha DATE NOT NULL,
    hora_inicio TIME NOT NULL,
    hora_fin TIME NOT NULL,
    estado VARCHAR(30) NOT NULL DEFAULT 'disponible',

    CONSTRAINT chk_bloque_horas
        CHECK (hora_fin > hora_inicio),

    CONSTRAINT uq_bloque_espacio_fecha_hora
        UNIQUE (id_espacio, fecha, hora_inicio)
);

-- migrate:down
DROP TABLE IF EXISTS bloque_horario CASCADE;
