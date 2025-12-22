import { models } from "../../DB.js";

const { Employee, City, Store, ShiftTemplate } =  models;

const postSeed = async (data) => {
  try {
 // Crear ciudad si no existe
    let city = await City.findOne({ where: { name: 'Medellín' } });
    if (!city) city = await City.create({ name: 'Medellín' });

    // Crear local si no existe
    let store = await Store.findOne({ where: { name: 'Local 1', cityId: city.id } });
    if (!store) {
      store = await Store.create({
        name: 'Local 1',
        cityId: city.id,
        minStaffPerShift: 2,
        requiresFixedSeller: true,
      });
    }

    // Crear empleados de prueba
    const employeesCount = await Employee.count({ where: { storeId: store.id } });
    if (employeesCount === 0) {
      await Employee.bulkCreate([
        { fullName: 'Juan Pérez', role: 'seller', storeId: store.id, isFixedSeller: true },
        { fullName: 'Ana Gómez', role: 'cashier', storeId: store.id },
        { fullName: 'Carlos Ruiz', role: 'stock', storeId: store.id },
      ]);
    }

    // Crear plantillas de turno
    const templatesCount = await ShiftTemplate.count({ where: { storeId: store.id } });
    if (templatesCount === 0) {
      await ShiftTemplate.bulkCreate([
        { storeId: store.id, name: 'AM', startTime: '08:00', endTime: '16:00', hours: 8, requiredRoles: { seller: 1, cashier: 1 } },
        { storeId: store.id, name: 'PM', startTime: '12:00', endTime: '20:00', hours: 8, requiredRoles: { seller: 1 } },
      ]);
    }

    return { ok: true, city, store };

  } catch (error) {
    console.error("❌ Error al crear los datos iniciales:", error.message);
  }
};
export { postSeed };