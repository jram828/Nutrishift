// Client/src/components/AssignmentGrid.jsx
import { DataGrid } from '@mui/x-data-grid';
import { Box, Typography } from '@mui/material';

const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];

export default function AssignmentGrid({ employees, assignments, shiftTemplates }) {
  const columns = [
    { field: 'employee', headerName: 'Empleado', width: 200 },
    ...days.map(d => ({ field: d, headerName: d, width: 180 }))
  ];

  const rows = employees.map(e => {
    const row = { id: e.id, employee: e.fullName };
    days.forEach(d => {
      const a = assignments.find(x => x.employeeId === e.id && new Date(x.date).getDay() === ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(d));
      row[d] = a ? shiftTemplates.find(st => st.id === a.shiftTemplateId)?.name : '';
    });
    return row;
  });

  // Validaciones visibles: múltiples turnos en un día (no debería), huecos de cobertura
  const hasIssues = false; // puedes precomputar y mostrar badges

  return (
    <Box>
      <Typography variant="h6">Cuadrante semanal</Typography>
      <DataGrid autoHeight rows={rows} columns={columns} />
      {hasIssues && <Typography color="error">Hay validaciones que revisar</Typography>}
    </Box>
  );
}