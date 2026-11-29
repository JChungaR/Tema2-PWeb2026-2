-- migrate:up
CREATE TABLE incidencia (
    id_incidencia SERIAL PRIMARY KEY,
    id_espacio INT NOT NULL REFERENCES espacio(id_espacio),
    id_usuario_reporta INT NOT NULL REFERENCES usuario(id_usuario),
    codigo VARCHAR(50) NOT NULL UNIQUE,
    tipo VARCHAR(80) NOT NULL,
    descripcion VARCHAR(1000) NOT NULL,
    fecha_detectada DATE NOT NULL,
    id_bloque INT REFERENCES bloque_horario(id_bloque),
    estado VARCHAR(30) NOT NULL DEFAULT 'reportada',
    fecha_solucion DATE,
    descripcion_solucion VARCHAR(1000)
);

-- migrate:down
DROP TABLE IF EXISTS incidencia CASCADE;
