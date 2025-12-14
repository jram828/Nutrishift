// Client/src/components/AvailabilityEditor.jsx
import { useState } from 'react';
import { Box, Typography, Checkbox, FormControlLabel, FormGroup } from '@mui/material';

const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const shifts = ['AM','PM'];

export default function AvailabilityEditor({ employee, onChange }) {
  const [availability, setAvailability] = useState(employee.availability || {});

  const toggle = (d, s) => {
    const set = new Set(availability[d] || []);
    set.has(s) ? set.delete(s) : set.add(s);
    const next = { ...availability, [d]: Array.from(set) };
    setAvailability(next);
    onChange?.(next);
  };

  return (
    <Box>
      <Typography variant="h6">{employee.fullName}</Typography>
      {days.map(d => (
        <FormGroup row key={d}>
          <Typography sx={{ width: 80 }}>{d}</Typography>
          {shifts.map(s => (
            <FormControlLabel
              key={s}
              control={<Checkbox checked={(availability[d] || []).includes(s)} onChange={() => toggle(d,s)} />}
              label={s}
            />
          ))}
        </FormGroup>
      ))}
    </Box>
  );
}