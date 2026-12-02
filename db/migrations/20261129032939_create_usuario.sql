-- migrate:up
CREATE TABLE usuario (
    id_usuario SERIAL PRIMARY KEY,
    id_rol INT NOT NULL REFERENCES rol(id_rol),
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    correo VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    codigo VARCHAR(30),
    carrera VARCHAR(100),
    ciclo INT,
    sede_asignada VARCHAR(50),
    estado VARCHAR(30) NOT NULL DEFAULT 'activo',
    inasistencias INT NOT NULL DEFAULT 0,

    CONSTRAINT chk_usuario_ciclo
        CHECK (ciclo IS NULL OR ciclo BETWEEN 1 AND 20),

    CONSTRAINT chk_usuario_inasistencias
        CHECK (inasistencias >= 0)
);

-- migrate:down

DROP TABLE IF EXISTS usuario CASCADE;