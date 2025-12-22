// Server/models/ShiftTemplate.js
import { DataTypes } from "sequelize";
export default (sequelize) =>
  sequelize.define(
    "ShiftTemplate",
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      storeId: { type: DataTypes.INTEGER, allowNull: false },
      name: { type: DataTypes.STRING, allowNull: false }, // Ej: "AM", "PM"
      startTime: { type: DataTypes.TIME, allowNull: false },
      endTime: { type: DataTypes.TIME, allowNull: false },
      hours: { type: DataTypes.INTEGER, allowNull: false }, // derivado
      requiredRoles: { type: DataTypes.JSON, allowNull: false }, // { seller:1, cashier:1 }
    },
    { tableName: "shift_templates", timestamps: false  }
  );
