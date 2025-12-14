// Server/models/Employee.js
import { DataTypes } from "sequelize";
export default (sequelize) =>
  sequelize.define(
    "Employee",
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      fullName: { type: DataTypes.STRING, allowNull: false },
      role: {
        type: DataTypes.ENUM("seller", "cashier", "stock"),
        allowNull: false,
      },
      storeId: { type: DataTypes.INTEGER, allowNull: false },
      maxWeeklyHours: { type: DataTypes.INTEGER, defaultValue: 40 },
      minWeeklyHours: { type: DataTypes.INTEGER, defaultValue: 20 },
      isFixedSeller: { type: DataTypes.BOOLEAN, defaultValue: false }, // si aplica
      availability: { type: DataTypes.JSON }, // { "Mon": ["AM","PM"], ... }
    },
    { tableName: "employees" }
  );
