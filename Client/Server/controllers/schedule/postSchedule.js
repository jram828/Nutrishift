import { models } from "../../DB.js";

const { Store, Employee, ShiftTemplate, WeekSchedule, ShiftAssignment } =  models;

import { buildAndSolveILP } from "../services/ilpOptimizer.js";

const postSchedule = async (storeId, weekStartDate ) => {
  try {
       const store = await Store.findByPk(storeId);
    if (!store) return res.status(404).json({ error: "Store not found" });

    const employees = await Employee.findAll({ where: { storeId } });
    const shiftTemplates = await ShiftTemplate.findAll({ where: { storeId } });

    const sol = await buildAndSolveILP({
      store,
      weekStartDate,
      employees,
      shiftTemplates,
    });
    if (!sol || sol.result.status !== "OPTIMAL") {
      return res
        .status(400)
        .json({ error: "No optimal solution", detail: sol?.result });
    }

    const start = new Date(weekStartDate);
    const end = new Date(weekStartDate);
    end.setDate(end.getDate() + 6);

    const ws = await WeekSchedule.create({
      storeId,
      weekStartDate: start.toISOString().slice(0, 10),
      weekEndDate: end.toISOString().slice(0, 10),
      status: "draft",
    });

    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const assignments = [];

    Object.entries(sol.result.vars).forEach(([name, value]) => {
      if (value >= 0.99 && name.startsWith("x_")) {
        const [, eId, stId, d] = name.split("_");
        const dayIdx = days.indexOf(d);
        const dt = new Date(weekStartDate);
        dt.setDate(dt.getDate() + dayIdx);
        assignments.push({
          weekScheduleId: ws.id,
          employeeId: Number(eId),
          shiftTemplateId: Number(stId),
          date: dt.toISOString().slice(0, 10),
        });
      }
    });

    await ShiftAssignment.bulkCreate(assignments);
    return { weekSchedule: ws, assignments };
  } catch (error) {
    console.error("❌ Error al transferir crear los horarios:", error.message);
  }
};
export { postSchedule };
