// Server/models/City.js
import { DataTypes } from "sequelize";
export default (sequelize) =>
  sequelize.define(
    "City",
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      name: { type: DataTypes.STRING, allowNull: false },
    },
    { tableName: "cities", timestamps: false  }
  );
