import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const BloqueoMantenimiento = sequelize.define('BloqueoMantenimiento', {
    id_bloqueo: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    id_espacio: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    id_encargado: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    fecha_inicio: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    fecha_fin: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    motivo: {
        type: DataTypes.TEXT,
        allowNull: false
    }
}, {
    tableName: 'bloqueo_mantenimiento',
    timestamps: false
});

export default BloqueoMantenimiento;