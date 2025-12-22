// Client/src/pages/SchedulerPage.jsx
import { useSelector } from "react-redux";
import StoreSelector from "../../components/StoreSelector/index.jsx";
import AssignmentGrid from "../../components/AssignmentGrid/index.jsx";
import { Box, Typography } from "@mui/material";

export default function SchedulerPage() {
  const { items: stores } = useSelector((s) => s.stores);
  const { assignments, current } = useSelector((s) => s.schedules);
  const selectedStore =
    stores.length > 0 && current
      ? stores.find((s) => s.id === current.storeId) || {}
      : {};
  const shiftTemplates = selectedStore.ShiftTemplates || [];
    const employees = useSelector((s) => s.employees.items);


  return (
    <Box p={2} display="flex" flexDirection="column" gap={3}>
      <StoreSelector />
     {selectedStore &&
       employees?.length > 0 &&
       shiftTemplates?.length > 0 &&
       assignments?.length > 0 ? (
        <AssignmentGrid
          employees={employees}
          assignments={assignments}
          shiftTemplates={shiftTemplates}
        />
      ) : (
        <Typography>
          No hay tienda seleccionada, empleados, plantillas o cuadrante generado
        </Typography>
      )}
    </Box>
  );
}
