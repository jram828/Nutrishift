// pages/AdminPanel.jsx
import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchWeekly } from "../../store/slices/shiftsSlice.js";
import {
  Box,
  Button,
  Paper,
  Typography,
  Tabs,
  Tab,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Stack,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import { startOfWeek, addDays, format, endOfDay } from "date-fns";
import axiosClient from "../../api/axiosClient";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { es } from "date-fns/locale";
  import { startOfDay} from "date-fns";

export default function TimeAdmin() {
  const { user } = useSelector((s) => s.user);
  const { weekly } = useSelector((s) => s.shifts);
  const dispatch = useDispatch();

  const [tab, setTab] = useState(0);

  // // Estado inicial: lunes a domingo de la semana actual
  // const today = new Date();
  // const initialMonday = startOfWeek(today, { weekStartsOn: 1 }); // lunes 00:00:00
  // const initialSunday = endOfDay(addDays(initialMonday, 6)); // domingo 23:59:59.999



const today = new Date();

const year = today.getFullYear();
const month = today.getMonth(); // 0-11
const day = today.getDate();

// inicio: 1 del mes actual a las 00:00
const initialStart = startOfDay(new Date(year, month, 1));

// fin: fecha actual a las 23:59:59.999
const initialEnd = endOfDay(new Date(year, month, day));

console.log("Rango:", {
  start: initialStart.toISOString(),
  end: initialEnd.toISOString(),
});

  // Estado para la fecha seleccionada en el calendario
  const [selectedDate, setSelectedDate] = useState(today);

  // // Estado para el rango de lunes a domingo
  // const [range, setRange] = useState({
  //   start: format(initialMonday, "yyyy-MM-dd"),
  //   end: format(initialSunday, "yyyy-MM-dd"),
  // });


  // Estado para el rango desde el 1 del mes hasta hoy
const [range, setRange] = useState({
  start: format(initialStart, "yyyy-MM-dd"),
  end: format(initialEnd, "yyyy-MM-dd"),
});

  useEffect(() => {
    if (user?.rol === "admin") {
      dispatch(fetchWeekly({ start: range.start, end: range.end }));
    }
  }, [user, range, dispatch]);

  if (!user || user.rol !== "admin") {
    return (
      <Typography variant="h6" sx={{ mt: 4, textAlign: "center" }}>
        No autorizado
      </Typography>
    );
  }

  const handleExport = async (type) => {
    try {
      const res = await axiosClient.get(
        `/reports?start=${range.start}&end=${range.end}`,
        { responseType: "blob" }
      );

      const blob = new Blob([res.data], {
        type:
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const link = document.createElement("a");
      link.href = window.URL.createObjectURL(blob);
      link.download = `report_${type}_${range.start}_${range.end}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("Error al descargar reporte", err);
    }
  };
 console.log(weekly);
  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h5" gutterBottom>
        Panel de administrador
      </Typography>

      {/* Selector de semana */}
      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
        <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={es}>
          <DatePicker
            label="Seleccionar semana"
            value={selectedDate}
            onChange={(newDate) => {
              if (!newDate) return;
              setSelectedDate(newDate);
              const monday = startOfWeek(newDate, { weekStartsOn: 1 });
              const sunday = addDays(monday, 6); // siempre lunes a domingo
              setRange({
                start: format(monday, "yyyy-MM-dd"),
                end: format(sunday, "yyyy-MM-dd"),
              });
            }}
            slotProps={{
              textField: { size: "small" },
            }}
          />
        </LocalizationProvider>
      </Stack>

      <Tabs value={tab} onChange={(e, v) => setTab(v)} sx={{ mb: 2 }}>
        <Tab label="Horas semanales" />
        <Tab label="Dominicales y festivos" />
        <Tab label="Novedades de nómina" />
        <Tab label="Detalle de horas" />
      </Tabs>

      <Paper sx={{ p: 2 }}>
        {tab === 0 && (
          <>
            <Stack direction="row" justifyContent="flex-end" sx={{ mb: 2 }}>
              <Button variant="contained" onClick={() => handleExport("horas")}>
                Exportar a Excel
              </Button>
            </Stack>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Nombre</TableCell>
                  <TableCell>Cédula</TableCell>
                  <TableCell>Laboradas</TableCell>
                  <TableCell>Regulares</TableCell>
                  <TableCell>Extra diurna</TableCell>
                  <TableCell>Extra nocturna</TableCell>
                  <TableCell>Nocturnas</TableCell>
                  <TableCell>Extras Dom/Fest</TableCell>
                  <TableCell>Recargo nocturno Dom/Fest</TableCell>
                  <TableCell>Extras nocturnas Dom/Fest</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(weekly || []).map((emp) => (
                  <TableRow key={emp.cedula}>
                    <TableCell>{emp.fullName }</TableCell>
                    <TableCell>{emp.cedula}</TableCell>
                    <TableCell>{emp.totalWorked?.toFixed(2)}</TableCell>
                    <TableCell>{emp.regular?.toFixed(2)}</TableCell>
                    <TableCell>{emp.extraDay?.toFixed(2)}</TableCell>
                    <TableCell>{emp.extraNight?.toFixed(2)}</TableCell>
                    <TableCell>{emp.night?.toFixed(2)}</TableCell>
                    <TableCell>{emp.extraHoliday?.toFixed(2)}</TableCell>
                    <TableCell>{emp.nightHoliday?.toFixed(2)}</TableCell>
                    <TableCell>{emp.extraNightHoliday?.toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </>
        )}

        {tab === 1 && (
          <>
            <Stack direction="row" justifyContent="flex-end" sx={{ mb: 2 }}>
              <Button
                variant="contained"
                onClick={() => handleExport("domfest")}
              >
                Exportar a Excel
              </Button>
            </Stack>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Nombre</TableCell>
                  <TableCell>Cédula</TableCell>
                  <TableCell>Fecha</TableCell>
                  <TableCell>Domingo</TableCell>
                  <TableCell>Festivo</TableCell>
                  <TableCell>Total</TableCell>
                  <TableCell>80% (Dom)</TableCell>
                  <TableCell>180% (Fest)</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(weekly || []).flatMap((emp) =>
                  (emp.days || []).map((d, idx) => (
                    <TableRow key={`${emp.cedula}-${idx}`}>
                      <TableCell>{emp.fullName }</TableCell>
                      <TableCell>{emp.cedula}</TableCell>
                      <TableCell>
                        {new Date(d.date).toLocaleDateString()}
                      </TableCell>
                      <TableCell>{d.sunday}</TableCell>
                      <TableCell>{d.holiday}</TableCell>
                      <TableCell>{d.sunday + d.holiday}</TableCell>
                      <TableCell>{d.sunday}</TableCell>
                      <TableCell>{d.holiday}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </>
        )}

        {tab === 2 && (
          <>
            <Stack direction="row" justifyContent="flex-end" sx={{ mb: 2 }}>
              <Button
                variant="contained"
                onClick={() => handleExport("novedades")}
              >
                Exportar a Excel
              </Button>
            </Stack>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Nombre</TableCell>
                  <TableCell>Cédula</TableCell>
                  <TableCell>Salario</TableCell>
                  <TableCell>Cargo</TableCell>
                  <TableCell>Area</TableCell>
                  <TableCell>Nuevo Ingreso</TableCell>
                  <TableCell>Retiro</TableCell>
                  <TableCell>Horas Extra diurnas</TableCell>
                  <TableCell>Recargo Nocturno</TableCell>
                  <TableCell>Horas Extra nocturnas</TableCell>
                  <TableCell>Horas Extras Dom/Fest</TableCell>
                  <TableCell>Recargo Nocturno Dom/Fest</TableCell>
                  <TableCell>Horas Extras Nocturnas Dom/Fest</TableCell>
                  <TableCell>Servicio Cofee No Salarial</TableCell>
                  <TableCell>Auxilio de Movilidad No Salarial</TableCell>
                  <TableCell>Bonificación No Salarial</TableCell>
                  <TableCell>Licencia No Remunerada</TableCell>
                  <TableCell>Licencia Remunerada</TableCell>
                  <TableCell>Deducción Préstamo</TableCell>
                  <TableCell>Incapacidad</TableCell>
                  <TableCell>Vacaciones</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(weekly || []).map((emp) => (
                  <TableRow key={`${emp.cedula}-nov`}>
                    <TableCell>{emp.fullName }</TableCell>
                    <TableCell>{emp.cedula}</TableCell>
                    <TableCell>{emp.salary}</TableCell>
                    <TableCell>{emp.position}</TableCell>
                    <TableCell>{emp.area}</TableCell>
                    <TableCell></TableCell>
                    <TableCell></TableCell>
                    <TableCell>{emp.extraDay?.toFixed(2)}</TableCell>
                    <TableCell>{emp.night?.toFixed(2)}</TableCell>
                    <TableCell>{emp.extraNight?.toFixed(2)}</TableCell>
                    <TableCell>{emp.extraHoliday?.toFixed(2)}</TableCell>
                    <TableCell>{emp.nightHoliday?.toFixed(2)}</TableCell>
                    <TableCell>{emp.extraNightHoliday?.toFixed(2)}</TableCell>
                    <TableCell></TableCell>
                    <TableCell></TableCell>
                    <TableCell></TableCell>
                    <TableCell></TableCell>
                    <TableCell></TableCell>
                    <TableCell></TableCell>
                    <TableCell></TableCell>
                    <TableCell></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </>
        )}

        {tab === 3 && (
          <>
            <Stack direction="row" justifyContent="flex-end" sx={{ mb: 2 }}>
              <Button
                variant="contained"
                onClick={() => handleExport("detalle horas")}
              >
                Exportar a Excel
              </Button>
            </Stack>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Nombre</TableCell>
                  <TableCell>Cédula</TableCell>
                  <TableCell>Laboradas</TableCell>
                  <TableCell>Regulares</TableCell>
                  <TableCell>Horas extra diurnas</TableCell>
                  <TableCell>Recargo nocturno</TableCell>
                  <TableCell>Horas extra nocturnas</TableCell>
                  <TableCell>Horas extra Dom/Fest</TableCell>
                  <TableCell>Recargo nocturno Dom/Fest</TableCell>
                  <TableCell>Horas extra nocturnas Dom/Fest</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(weekly || []).map((emp) => (
                  <TableRow key={emp.cedula}>
                    <TableCell>{emp.fullName }</TableCell>
                    <TableCell>{emp.cedula}</TableCell>
                    <TableCell>{emp.totalWorked?.toFixed(2)}</TableCell>
                    <TableCell>{emp.regular?.toFixed(2)}</TableCell>
                    <TableCell>{emp.extraDay?.toFixed(2)}</TableCell>
                    <TableCell>{emp.night?.toFixed(2)}</TableCell>
                    <TableCell>{emp.extraNight?.toFixed(2)}</TableCell>
                    <TableCell>{emp.extraHoliday?.toFixed(2)}</TableCell>
                    <TableCell>{emp.nightHoliday?.toFixed(2)}</TableCell>
                    <TableCell>{emp.extraNightHoliday?.toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </>
        )}
      </Paper>
    </Box>
  );
}
