import { DataTypes } from "sequelize";

export default (sequelize) => {
  const User = sequelize.define(
    "User",
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      cedula: { type: DataTypes.BIGINT, unique: true, allowNull: false },
      password: { type: DataTypes.STRING, allowNull: false },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      fullName: { type: DataTypes.STRING, allowNull: false },
      rol: {
        type: DataTypes.ENUM("admin", "empleado"),
        allowNull: false,
        defaultValue: "empleado",
      },
      activo: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
    },
    { timestamps: false }
  );
  return User;
};