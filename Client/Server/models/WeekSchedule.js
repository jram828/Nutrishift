// Server/models/WeekSchedule.js
import { DataTypes } from "sequelize";
export default (sequelize) =>
  sequelize.define(
    "WeekSchedule",
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      storeId: { type: DataTypes.INTEGER, allowNull: false },
      weekStartDate: { type: DataTypes.DATEONLY, allowNull: false }, // Lunes
      weekEndDate: { type: DataTypes.DATEONLY, allowNull: false }, // Domingo
      status: {
        type: DataTypes.ENUM("draft", "published"),
        defaultValue: "draft",
      },
    },
    { tableName: "week_schedules", timestamps: false  }
  );
