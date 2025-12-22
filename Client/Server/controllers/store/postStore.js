import { models } from "../../DB.js";

    const { Store} =  models;

const postStore = async (data) => {
  try {


  const store = await Store.create(data);
  return store;
  } catch (error) {
    console.error("❌ Error al crear la tienda:", error.message);
  }
};
export { postStore };