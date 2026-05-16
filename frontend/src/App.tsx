import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider, CssBaseline } from "@mui/material";
import { theme } from "./theme";
import { Navbar } from "./components/Navbar";
import { Inicio } from "./pages/Inicio/Inicio";
import { FormPedido } from "./pages/FormPedido/FormPedido";
import { ListaPedidos } from "./pages/ListaPedidos";
import { DetallePedido } from "./pages/DetallePedido";
import { EvaluacionPedido } from "./pages/EvaluacionPedido";
import { CalendarioReservas } from "./pages/CalendarioReservas";
import { TareasPedido } from "./pages/TareasPedido";
import { GestionRecursos } from "./pages/GestionRecursos";
import { EdicionPedido } from "./pages/EdicionPedido";

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/nuevo-pedido" element={<FormPedido />} />
          <Route path="/pedidos" element={<ListaPedidos />} />
          <Route path="/pedidos/:id/evaluacion" element={<EvaluacionPedido />} />
          <Route path="/pedidos/:id/editar" element={<EdicionPedido />} />
          <Route path="/pedidos/:id" element={<DetallePedido />} />
          <Route path="/pedidos/:id/tareas" element={<TareasPedido />} />
          <Route path="/reservas" element={<CalendarioReservas />} />
          <Route path="*" element={<Navigate to="/" replace />} />
          <Route path="/gestion-recursos" element={<GestionRecursos />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
