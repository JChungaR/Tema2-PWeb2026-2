-- migrate:up
CREATE TABLE equipamiento (
    id_equipamiento SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE
);

-- migrate:down

DROP TABLE IF EXISTS equipamiento CASCADE;