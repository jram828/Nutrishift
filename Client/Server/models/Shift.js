// models/Shift.js
import { DataTypes } from 'sequelize';

export default (sequelize) => {
  const Shift = sequelize.define('Shift', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    employeeId: { type: DataTypes.INTEGER, allowNull: false },
    startAt: { type: DataTypes.DATE, allowNull: false },
    endAt: { type: DataTypes.DATE, allowNull: true },
    workedHours: { type: DataTypes.FLOAT, defaultValue: 0 },
    regularHours: { type: DataTypes.FLOAT, defaultValue: 0 },
    extraHoursDay: { type: DataTypes.FLOAT, defaultValue: 0 },
    extraHoursNight: { type: DataTypes.FLOAT, defaultValue: 0 },
    nightHours: { type: DataTypes.FLOAT, defaultValue: 0 },
    isSunday: { type: DataTypes.BOOLEAN, defaultValue: false },
    isHoliday: { type: DataTypes.BOOLEAN, defaultValue: false },
    notes: { type: DataTypes.TEXT, allowNull: true }
  }, {
    tableName: 'Shifts',
    timestamps: false
  });

  return Shift;
};
