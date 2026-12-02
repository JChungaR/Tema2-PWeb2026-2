import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const Equipamiento = sequelize.define('Equipamiento', {
    id_equipamiento: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    nombre: {
        type: DataTypes.STRING(80),
        allowNull: false,
        unique: true
    }
}, {
    tableName: 'equipamiento',
    timestamps: false
});

export default Equipamiento;