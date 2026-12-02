import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const EspacioEquipamiento = sequelize.define('EspacioEquipamiento', {
    id_espacio: {
        type: DataTypes.INTEGER,
        primaryKey: true
    },
    id_equipamiento: {
        type: DataTypes.INTEGER,
        primaryKey: true
    },
    cantidad: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1
    }
}, {
    tableName: 'espacio_equipamiento',
    timestamps: false
});

export default EspacioEquipamiento;