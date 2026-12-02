-- migrate:up
CREATE TABLE reserva (
    id_reserva SERIAL PRIMARY KEY,
    id_usuario INT NOT NULL REFERENCES usuario(id_usuario),
    id_bloque INT NOT NULL UNIQUE REFERENCES bloque_horario(id_bloque),
    codigo_reserva VARCHAR(50) NOT NULL UNIQUE,
    motivo VARCHAR(500) NOT NULL,
    cantidad_asistentes INT NOT NULL,
    estado VARCHAR(30) NOT NULL DEFAULT 'pendiente',
    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    hora_llegada TIMESTAMP,

    CONSTRAINT chk_reserva_asistentes
        CHECK (cantidad_asistentes > 0)
);

-- migrate:down
DROP TABLE IF EXISTS reserva CASCADE;
