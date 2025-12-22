// pages/EmpleadoJornada.jsx
import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { startShift, endShift } from "../../store/slices/shiftsSlice.js";
import {
  Box,
  Button,
  Paper,
  Typography,
  Stack,
  Alert,
  CircularProgress,
  Chip,
} from "@mui/material";
import axios from "axios";

export default function EmployeeShift() {
  const { user } = useSelector((s) => s.user);
  const dispatch = useDispatch();

  const [hasOpenShift, setHasOpenShift] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setFetching(true);
        const { data } = await axios.get("/api/me/open-shift");
        if (!mounted) return;
        setHasOpenShift(Boolean(data?.id));
        setError(null);
      } catch (e) {
        if (!mounted) return;
        setError("No se pudo verificar el estado de la jornada.");
      } finally {
        if (mounted) setFetching(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const handleStart = async () => {
    try {
      setLoading(true);
      await dispatch(startShift({ employeeId: user.id })).unwrap();
      setHasOpenShift(true);
      setError(null);
    } catch (e) {
      setError(e?.message || "No se pudo iniciar la jornada.");
    } finally {
      setLoading(false);
    }
  };

  const handleEnd = async () => {
    try {
      setLoading(true);
      await dispatch(endShift({ employeeId: user.id })).unwrap();
      setHasOpenShift(false);
      setError(null);
    } catch (e) {
      setError(e?.message || "No se pudo finalizar la jornada.");
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <Box sx={{ display: "flex", justifyContent: "center", mt: 6 }}>
      <Paper sx={{ p: 4, width: 440 }}>
        <Stack spacing={2} alignItems="center">
          <Typography variant="h6">{user.nombre}</Typography>
          <Typography variant="body2" color="text.secondary">
            Cédula: {user.cedula}
          </Typography>

          <Chip
            label={hasOpenShift ? "Jornada abierta" : "Sin jornada abierta"}
            color={hasOpenShift ? "success" : "default"}
            variant={hasOpenShift ? "filled" : "outlined"}
          />

          {error && (
            <Alert severity="error" sx={{ width: "100%" }}>
              {error}
            </Alert>
          )}
          {fetching ? (
            <Stack direction="row" alignItems="center" spacing={1}>
              <CircularProgress size={22} />
              <Typography variant="body2" color="text.secondary">
                Verificando estado...
              </Typography>
            </Stack>
          ) : !hasOpenShift ? (
            <Button
              variant="contained"
              color="success"
              onClick={handleStart}
              disabled={loading}
              fullWidth
            >
              {loading ? "Iniciando..." : "Iniciar jornada"}
            </Button>
          ) : (
            <Button
              variant="contained"
              color="error"
              onClick={handleEnd}
              disabled={loading}
              fullWidth
            >
              {loading ? "Finalizando..." : "Finalizar jornada"}
            </Button>
          )}
        </Stack>
      </Paper>
    </Box>
  );
}
