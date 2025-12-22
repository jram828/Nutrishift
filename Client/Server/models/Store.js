// Server/models/Store.js
import { DataTypes } from "sequelize";
export default (sequelize) =>
  sequelize.define(
    "Store",
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      name: { type: DataTypes.STRING, allowNull: false },
      cityId: { type: DataTypes.INTEGER, allowNull: false },
      minStaffPerShift: { type: DataTypes.INTEGER, defaultValue: 1 },
      requiresFixedSeller: { type: DataTypes.BOOLEAN, defaultValue: false },
    },
    { tableName: "stores", timestamps: false  }
  );
