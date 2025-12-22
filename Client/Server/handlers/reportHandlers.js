// handlers/exportReportsHandler.js
import { exportReports } from '../controllers/report/exportReports.js';

export const exportReportsHandler = async (req, res) => {
  try {
    const { start, end } = req.query;
    const buffer = await exportReports(start, end);

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=report_${start}_${end}.xlsx`
    );

    res.send(buffer); // 🔥 envía el archivo binario
  } catch (error) {
    console.error(error);
    res.status(400).json({ error: error.message });
  }
};