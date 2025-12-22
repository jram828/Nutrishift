// Client/src/pages/SetupPage.jsx
import { useDispatch, useSelector } from 'react-redux';
import { Box, Button, Typography } from '@mui/material';
import EmployeeForm from '../../components/EmployeeForm/index.jsx';
import EmployeeList from '../../components/EmployeeList/index.jsx';
import ShiftTemplateList from '../../components/ShiftTemplateList/index.jsx';
import AvailabilityEditor from '../../components/AvailabilityEditor/index.jsx';
import { useEffect } from 'react';
import { loadStores } from '../../store/slices/storesSlice.js';
import { loadEmployees } from '../../store/slices/employeesSlice.js';
import { seed } from '../../api/schedules.js';

export default function SetupPage() {
  const store = useSelector(s => s.stores.items[0]); // temporal
  const employees = useSelector(s => s.employees.items);
 const dispatch = useDispatch();
//     useEffect(() => {
//     dispatch(loadStores());
//     if (store) dispatch(loadEmployees(store.id));
//   }, [dispatch, store]);

    const handleSeed = async () => {
    await seed();
    // recargar datos en Redux
    dispatch(loadStores());
    if (store) dispatch(loadEmployees(store.id));
  };


  return (
    <Box p={2} display="flex" flexDirection="column" gap={3}>
      <Typography variant="h5">Configuración del local</Typography>
      <Button  variant="outlined" onClick={handleSeed}>
        Crear datos de prueba (Seed)
      </Button>

      {store && (
        <>
          <EmployeeForm storeId={store.id} onCreated={() => {}} />
          <EmployeeList storeId={store.id} />
          <ShiftTemplateList storeId={store.id} />

          <Typography variant="h6">Disponibilidad de empleados</Typography>
          {employees.map(emp => (
            <AvailabilityEditor
              key={emp.id}
              employee={emp}
              onChange={(avail) => console.log('Guardar disponibilidad', emp.id, avail)}
            />
          ))}
        </>
      )}
    </Box>
  );
}