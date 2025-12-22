// Server/models/Employee.js
import { DataTypes } from "sequelize";
export default (sequelize) =>
  sequelize.define(
    "Employee",
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      cedula: { type: DataTypes.BIGINT, unique: true, allowNull: false },
      fullName: { type: DataTypes.STRING, allowNull: false },
      rol: {
        type: DataTypes.ENUM("admin", "empleado"),
        allowNull: false, defaultValue: 'empleado'
      },
      salary: { type: DataTypes.BIGINT, allowNull: false, defaultValue: 0 },
      position: { type: DataTypes.STRING, allowNull: true },
      area: { type: DataTypes.STRING, allowNull: true },
      storeId: { type: DataTypes.INTEGER, allowNull: true },
      maxWeeklyHours: { type: DataTypes.INTEGER, defaultValue: 40 },
      minWeeklyHours: { type: DataTypes.INTEGER, defaultValue: 20 },
      isFixedSeller: { type: DataTypes.BOOLEAN, defaultValue: false }, // si aplica
      availability: { type: DataTypes.JSON }, // { "Mon": ["AM","PM"], ... }
      activo: { type: DataTypes.BOOLEAN, defaultValue: true },
    },
    { tableName: "Employees", timestamps: false }
  );