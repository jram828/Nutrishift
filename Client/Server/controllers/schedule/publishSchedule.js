import { models } from "../../DB.js";

const { WeekSchedule} =
  models;

const publishSchedule = async (id) => {
  try {
    const ws = await WeekSchedule.findByPk(id);
    if (!ws) return { error: "Not found" };
    ws.status = "published";
    await ws.save();
    return ws;
  } catch (error) {
    console.error("❌ Error al publicar los horarios:", error.message);
  }
};
export { publishSchedule };
