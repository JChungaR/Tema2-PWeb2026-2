import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const Espacio = sequelize.define('Espacio', {
    id_espacio: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    codigo: {
        type: DataTypes.STRING(20),
        allowNull: false,
        unique: true
    },
    nombre: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    tipo: {
        type: DataTypes.STRING(40),
        allowNull: false
    },
    sede: {
        type: DataTypes.STRING(80),
        allowNull: false
    },
    pabellon: {
        type: DataTypes.STRING(20),
        allowNull: true
    },
    piso: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    aforo: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    descripcion: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    estado: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: 'activo'
    }
}, {
    tableName: 'espacio',
    timestamps: false
});

export default Espacio;