// Server/models/ShiftAssignment.js
import { DataTypes } from "sequelize";

export default (sequelize) =>
  sequelize.define(
    "ShiftAssignment",
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      weekScheduleId: { type: DataTypes.INTEGER, allowNull: false },
      employeeId: { type: DataTypes.INTEGER, allowNull: false },
      shiftTemplateId: { type: DataTypes.INTEGER, allowNull: false },
      date: { type: DataTypes.DATEONLY, allowNull: false },
    },
    {
      tableName: "shift_assignments", timestamps: false,
      indexes: [
        {
          unique: true,
          fields: ["weekScheduleId", "employeeId", "date", "shiftTemplateId"],
          name: "unique_shift_assignment", // 👈 nombre explícito para evitar conflictos
        },
      ],
    }
  );