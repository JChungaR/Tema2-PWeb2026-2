import { DataTypes } from 'sequelize';
import sequelize from '../../configs/database.js';

const Rol = sequelize.define('Rol', {
    id_rol: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    nombre: {
        type: DataTypes.STRING(40),
        allowNull: false,
        unique: true
    }
}, {
    tableName: 'rol',
    timestamps: false
});

export default Rol;