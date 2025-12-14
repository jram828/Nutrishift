// Client/src/components/StoreSelector.jsx
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { loadStores } from '../store/slices/storesSlice';
import { loadEmployees } from '../store/slices/employeesSlice';
import { optimizeSchedule } from '../store/slices/schedulesSlice';
import { Box, TextField, MenuItem, Button } from '@mui/material';

export default function StoreSelector() {
  const dispatch = useDispatch();
  const { items: stores } = useSelector(s => s.stores);
  const [storeId, setStoreId] = useState('');
  const [weekStartDate, setWeekStartDate] = useState('');

  useEffect(() => { dispatch(loadStores()); }, [dispatch]);

  const handleGenerate = () => {
    if (!storeId || !weekStartDate) return;
    dispatch(loadEmployees(storeId));
    dispatch(optimizeSchedule({ storeId, weekStartDate }));
  };

  return (
    <Box display="flex" gap={2}>
      <TextField select label="Local" value={storeId} onChange={(e) => setStoreId(e.target.value)} fullWidth required>
        {stores.map(s => <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>)}
      </TextField>
      <TextField label="Inicio de semana (Lunes)" type="date" value={weekStartDate} onChange={(e) => setWeekStartDate(e.target.value)} required />
      <Button variant="contained" onClick={handleGenerate}>Generar cuadrante</Button>
    </Box>
  );
}