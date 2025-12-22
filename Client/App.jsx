import { Outlet, Link } from 'react-router-dom';
import { AppBar, Toolbar, Typography, Box, Button } from '@mui/material';

export default function App() {
  return (
    <Box>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>NUTRISHIFT</Typography>
          <Button color="inherit" component={Link} to="/scheduler">Scheduler</Button>
          <Button color="inherit" component={Link} to="/setup">Configurar local</Button>
          <Button color="inherit" component={Link} to="/reportes">Control de Tiempos</Button>
        </Toolbar>
      </AppBar>
      <Box p={2}>
        <Outlet />
      </Box>
    </Box>
  );
}