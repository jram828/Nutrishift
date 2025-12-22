// Client/src/components/ShiftTemplateList.jsx
import { useEffect, useState } from 'react';
import axiosClient from '../../api/axiosClient.js';
import { Box, Typography, IconButton } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import DeleteIcon from '@mui/icons-material/Delete';
import ShiftTemplateEditor from '../ShiftTemplateEditor/index.jsx';

export default function ShiftTemplateList({ storeId }) {
  const [templates, setTemplates] = useState([]);

  const loadTemplates = async () => {
    const { data } = await axiosClient.get(`/stores/${storeId}`);
    setTemplates(data.ShiftTemplates || []);
  };

  useEffect(() => {
    if (storeId) loadTemplates();
  }, [storeId]);

  const handleDelete = async (id) => {
    await axiosClient.delete(`/shiftTemplates/${id}`);
    loadTemplates();
  };

  const handleSave = async (tpl) => {
    await axiosClient.post('/shiftTemplates', { ...tpl, storeId });
    loadTemplates();
  };

  const columns = [
    { field: 'name', headerName: 'Nombre', width: 120 },
    { field: 'startTime', headerName: 'Inicio', width: 120 },
    { field: 'endTime', headerName: 'Fin', width: 120 },
    { field: 'hours', headerName: 'Horas', width: 100 },
    {
      field: 'requiredRoles',
      headerName: 'Roles requeridos',
      width: 200,
      renderCell: (params) => JSON.stringify(params.value)
    },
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
      <Typography variant="h6">Plantillas de turno</Typography>
      <ShiftTemplateEditor onSave={handleSave} />
      <DataGrid autoHeight rows={templates} columns={columns} getRowId={(row) => row.id} />
    </Box>
  );
}