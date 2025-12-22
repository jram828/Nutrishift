// pages/Login.jsx
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { setUser } from '../../store/slices/userSlice.js';
import { Box, TextField, Button, Typography, Paper } from '@mui/material';
import axios from 'axios';

export default function Login() {
  const dispatch = useDispatch();
  const [cedula, setCedula] = useState('');
  const [password, setPassword] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();
    const { data } = await axios.post('/api/auth/login', { cedula, password });
    dispatch(setUser(data)); // { id, cedula, nombre, rol, ... }
  };

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
      <Paper sx={{ p: 4, width: 360 }}>
        <Typography variant="h6" gutterBottom>Inicio de sesión</Typography>
        <form onSubmit={onSubmit}>
          <TextField fullWidth label="Cédula" value={cedula} onChange={e => setCedula(e.target.value)} sx={{ mb: 2 }} />
          <TextField fullWidth label="Contraseña" type="password" value={password} onChange={e => setPassword(e.target.value)} sx={{ mb: 2 }} />
          <Button type="submit" variant="contained" color="primary" fullWidth>Ingresar</Button>
        </form>
      </Paper>
    </Box>
  );
}