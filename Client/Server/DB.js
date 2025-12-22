import { config } from "dotenv";
import { Sequelize } from "sequelize";

import CityModel from './models/City.js';
import StoreModel from './models/Store.js';
import EmployeeModel from './models/Employee.js';
import ShiftTemplateModel from './models/ShiftTemplate.js';
import WeekScheduleModel from './models/WeekSchedule.js';
import ShiftAssignmentModel from './models/ShiftAssignment.js';
import ShiftModel from './models/Shift.js';
import UserModel from './models/User.js';

config(); // Cargar variables de entorno desde el archivo .env

const { DB_USER, DB_PASSWORD, DB_HOST, DB_NAME, DB_DEPLOY } = process.env;
// console.log("Datos conexion:", { DB_USER, DB_PASSWORD, DB_HOST, DB_NAME, DB_DEPLOY });



//! Configuración de Sequelize para entorno local

// const sequelize = new Sequelize(
//   `postgres://${DB_USER}:${DB_PASSWORD}@${DB_HOST}/${DB_NAME}`,
//   { logging: false, native: false }
// );

//! Configuración de Sequelize para despliegue en Render

const sequelize = new Sequelize(DB_DEPLOY, {
  logging: false,
  native: false,
  dialectOptions: {
    ssl: {
      require: true,
    },
  },
});

const City = CityModel(sequelize);
const Store = StoreModel(sequelize);
const Employee = EmployeeModel(sequelize);
const ShiftTemplate = ShiftTemplateModel(sequelize);
const WeekSchedule = WeekScheduleModel(sequelize);
const ShiftAssignment = ShiftAssignmentModel(sequelize);
const Shift = ShiftModel(sequelize);
const User = UserModel(sequelize);

// Relaciones
City.hasMany(Store, { foreignKey: 'cityId' });
Store.belongsTo(City, { foreignKey: 'cityId' });

Store.hasMany(Employee, { foreignKey: 'storeId' });
Employee.belongsTo(Store, { foreignKey: 'storeId' });

Store.hasMany(ShiftTemplate, { foreignKey: 'storeId' });
ShiftTemplate.belongsTo(Store, { foreignKey: 'storeId' });

WeekSchedule.belongsTo(Store, { foreignKey: 'storeId' });
Store.hasMany(WeekSchedule, { foreignKey: 'storeId' });

WeekSchedule.hasMany(ShiftAssignment, { foreignKey: 'weekScheduleId' });
ShiftAssignment.belongsTo(WeekSchedule, { foreignKey: 'weekScheduleId' });

ShiftAssignment.belongsTo(Employee, { foreignKey: 'employeeId' });
Employee.hasMany(ShiftAssignment, { foreignKey: 'employeeId' });

ShiftAssignment.belongsTo(ShiftTemplate, { foreignKey: 'shiftTemplateId' });
ShiftTemplate.hasMany(ShiftAssignment, { foreignKey: 'shiftTemplateId' });

Employee.hasMany(Shift, { foreignKey: 'employeeId' });
Shift.belongsTo(Employee, { foreignKey: 'employeeId' });

const models = {
  ...sequelize.models,
  conn: sequelize,
};

export { models };