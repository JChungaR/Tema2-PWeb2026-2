import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const IncidenciaEquipamiento = sequelize.define('IncidenciaEquipamiento', {
    id_incidencia: {
        type: DataTypes.INTEGER,
        primaryKey: true
    },
    id_equipamiento: {
        type: DataTypes.INTEGER,
        primaryKey: true
    },
    cantidad_afectada: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1
    },
    detalle: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    tableName: 'incidencia_equipamiento',
    timestamps: false
});

export default IncidenciaEquipamiento;