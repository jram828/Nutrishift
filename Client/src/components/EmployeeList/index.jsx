// Client/src/components/EmployeeList.jsx
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { loadEmployees } from '../../store/slices/employeesSlice.js';
import axiosClient from '../../api/axiosClient.js';
import { Box, Typography, IconButton } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import DeleteIcon from '@mui/icons-material/Delete';

export default function EmployeeList({ storeId }) {
  const dispatch = useDispatch();
  const { items: employees } = useSelector(s => s.employees);

  useEffect(() => {
    if (storeId) dispatch(loadEmployees(storeId));
  }, [storeId, dispatch]);

  const handleDelete = async (id) => {
    await axiosClient.delete(`/employees/${id}`);
    dispatch(loadEmployees(storeId));
  };

  const columns = [
    { field: 'fullName', headerName: 'Nombre', width: 200 },
    { field: 'role', headerName: 'Rol', width: 120 },
    { field: 'minWeeklyHours', headerName: 'Horas mín', width: 120 },
    { field: 'maxWeeklyHours', headerName: 'Horas máx', width: 120 },
    { field: 'isFixedSeller', headerName: 'Fijo', width: 100, renderCell: (params) => params.value ? 'Sí' : 'No' },
    {
      field: 'actions',
      headerName: 'Acciones',
      width: 100,
      renderCell: (params) => (
        <IconButton onClick={() => handleDelete(params.row.id)}><DeleteIcon /></IconButton>
      )
    }
  ];

  return (
    <Box>
      <Typography variant="h6">Empleados</Typography>
      <DataGrid autoHeight rows={employees} columns={columns} getRowId={(row) => row.id} />
    </Box>
  );
}