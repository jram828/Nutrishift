// Client/src/components/ShiftTemplateEditor.jsx
import { useState } from 'react';
import { Box, TextField, Button, Typography, Chip } from '@mui/material';

export default function ShiftTemplateEditor({ template = {}, onSave }) {
  const [name, setName] = useState(template.name || 'AM');
  const [startTime, setStartTime] = useState(template.startTime || '08:00');
  const [endTime, setEndTime] = useState(template.endTime || '16:00');
  const [requiredRoles, setRequiredRoles] = useState(template.requiredRoles || { seller:1 });

  const hours = (() => {
    const [sh, sm] = startTime.split(':').map(Number);
    const [eh, em] = endTime.split(':').map(Number);
    return Math.max(0, (eh + em/60) - (sh + sm/60));
  })();

  return (
    <Box display="flex" gap={2} alignItems="center">
      <TextField label="Nombre" value={name} onChange={(e)=>setName(e.target.value)} />
      <TextField label="Inicio" type="time" value={startTime} onChange={(e)=>setStartTime(e.target.value)} />
      <TextField label="Fin" type="time" value={endTime} onChange={(e)=>setEndTime(e.target.value)} />
      <Typography>Horas: <Chip label={hours.toFixed(1)} /></Typography>
      <Button variant="contained" onClick={()=>onSave({ name, startTime, endTime, hours: Math.round(hours), requiredRoles })}>Guardar</Button>
    </Box>
  );
}