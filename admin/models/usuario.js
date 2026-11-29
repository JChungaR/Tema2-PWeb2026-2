import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const Usuario = sequelize.define('Usuario', {
    id_usuario: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    id_rol: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    nombres: {
        type: DataTypes.STRING(80),
        allowNull: false
    },
    apellidos: {
        type: DataTypes.STRING(80),
        allowNull: false
    },
    correo: {
        type: DataTypes.STRING(120),
        allowNull: false,
        unique: true
    },
    password_hash: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    codigo: {
        type: DataTypes.STRING(20),
        allowNull: true
    },
    carrera: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    ciclo: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    sede_asignada: {
        type: DataTypes.STRING(50),
        allowNull: true
    },
    estado: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: 'activo'
    },
    inasistencias: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
    }
}, {
    tableName: 'usuario',
    timestamps: false
});

export default Usuario;