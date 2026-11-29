-- migrate:up
CREATE TABLE horario_atencion (
    id_horario SERIAL PRIMARY KEY,
    id_espacio INT NOT NULL REFERENCES espacio(id_espacio)
        ON DELETE CASCADE,
    dia_semana VARCHAR(15) NOT NULL,
    hora_apertura TIME NOT NULL,
    hora_cierre TIME NOT NULL,
    duracion_bloque INT NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,

    CONSTRAINT chk_horario_horas
        CHECK (hora_cierre > hora_apertura),
    CONSTRAINT chk_horario_duracion
        CHECK (duracion_bloque > 0)
);

-- migrate:down

DROP TABLE IF EXISTS horario_atencion CASCADE;