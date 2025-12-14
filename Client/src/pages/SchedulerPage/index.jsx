// Client/src/pages/SchedulerPage.jsx
import { useSelector } from 'react-redux';
import StoreSelector from '../components/StoreSelector';
import AssignmentGrid from '../components/AssignmentGrid';
import { Box } from '@mui/material';

export default function SchedulerPage() {
  const { items: stores } = useSelector(s => s.stores);
  const { assignments, current } = useSelector(s => s.schedules);
  const selectedStore = stores.find(s => s.id === current?.storeId) || {};
  const shiftTemplates = selectedStore.ShiftTemplates || [];

  return (
    <Box p={2} display="flex" flexDirection="column" gap={3}>
      <StoreSelector />
      {current && <AssignmentGrid employees={useSelector(s => s.employees.items)} assignments={assignments} shiftTemplates={shiftTemplates} />}
    </Box>
  );
}