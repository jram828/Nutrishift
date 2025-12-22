import { models } from "../../DB.js";

const { Store, Employee, ShiftTemplate, WeekSchedule, ShiftAssignment } =
  models;

import { buildAndSolveILP } from "../../services/ilpOptimizer.js";

const postSchedule = async (storeId, weekStartDate) => {
  try {
    const store = await Store.findByPk(storeId);
    console.log(
      "Generating schedule for Store:",
      storeId,
      "Week starting:",
      weekStartDate
    );
    if (!store) return res.status(404).json({ error: "Store not found" });

    const employees = await Employee.findAll({ where: { storeId } });
    console.log("Found employees:", employees.length);

    const shiftTemplates = await ShiftTemplate.findAll({ where: { storeId } });
    console.log("Found shift templates:", shiftTemplates.length);

    const availability = {};
  employees.forEach(e => {
    const base = e.availability || {};
    availability[e.id] = {
      Mon: base.Mon || shiftTemplates.map(st => st.name),
      Tue: base.Tue || shiftTemplates.map(st => st.name),
      Wed: base.Wed || shiftTemplates.map(st => st.name),
      Thu: base.Thu || shiftTemplates.map(st => st.name),
      Fri: base.Fri || shiftTemplates.map(st => st.name),
      Sat: base.Sat || shiftTemplates.map(st => st.name),
      Sun: base.Sun || shiftTemplates.map(st => st.name),
    };
  });


    const sol = await buildAndSolveILP({
      store,
      weekStartDate,
      employees,
      shiftTemplates,
      availability,
    });

    console.log("ILP Solution:", sol);

    if (!sol || sol.result.status !== "OPTIMAL") {
      return { error: "No optimal solution", detail: sol?.result };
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

    console.log("Created WeekSchedule:", ws);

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

    const sa = await ShiftAssignment.bulkCreate(assignments);
    console.log("Created ShiftAssignments:", sa.length);

    return { weekSchedule: ws, assignments };
  } catch (error) {
    console.error("❌ Error al crear los horarios:", error.message);
  }
};
export { postSchedule };
