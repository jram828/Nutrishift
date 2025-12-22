import { models } from "../../DB.js";

const { Store, City, ShiftTemplate } =  models;

const getStores = async () => {
  try {

  const stores = await Store.findAll({ include: [City, ShiftTemplate] });
  return stores;
  } catch (error) {
    console.error("❌ Error al consultar las tiendas:", error.message);
  }
};
export { getStores };