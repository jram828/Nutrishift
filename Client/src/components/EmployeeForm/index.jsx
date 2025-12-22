// Client/src/components/EmployeeForm.jsx
import { useState } from 'react';
import { Box, TextField, Button, MenuItem, Typography } from '@mui/material';
import axiosClient from '../../api/axiosClient.js';

export default function EmployeeForm({ storeId, onCreated }) {
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('');
  const [minWeeklyHours, setMinWeeklyHours] = useState(20);
  const [maxWeeklyHours, setMaxWeeklyHours] = useState(40);
  const [isFixedSeller, setIsFixedSeller] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fullName || !role) return;

    try {
      const { data } = await axiosClient.post('/employees', {
        fullName,
        role,
        storeId,
        minWeeklyHours,
        maxWeeklyHours,
        isFixedSeller,
        availability: {}, // vacío al inicio
      });
      onCreated?.(data);
      setFullName('');
      setRole('');
    } catch (err) {
      console.error('Error creando empleado', err);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} display="flex" flexDirection="column" gap={2} p={2}>
      <Typography variant="h6">Agregar empleado</Typography>
      <TextField
        label="Nombre completo"
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
        required
      />
      <TextField
        select
        label="Rol"
        value={role}
        onChange={(e) => setRole(e.target.value)}
        required
      >
        <MenuItem value="seller">Vendedor</MenuItem>
        <MenuItem value="cashier">Cajero</MenuItem>
        <MenuItem value="stock">Bodega</MenuItem>
      </TextField>
      <TextField
        label="Horas mínimas semanales"
        type="number"
        value={minWeeklyHours}
        onChange={(e) => setMinWeeklyHours(Number(e.target.value))}
      />
      <TextField
        label="Horas máximas semanales"
        type="number"
        value={maxWeeklyHours}
        onChange={(e) => setMaxWeeklyHours(Number(e.target.value))}
      />
      <TextField
        select
        label="¿Es vendedor fijo?"
        value={isFixedSeller ? 'yes' : 'no'}
        onChange={(e) => setIsFixedSeller(e.target.value === 'yes')}
      >
        <MenuItem value="no">No</MenuItem>
        <MenuItem value="yes">Sí</MenuItem>
      </TextField>
      <Button type="submit" variant="contained">Guardar empleado</Button>
    </Box>
  );
}