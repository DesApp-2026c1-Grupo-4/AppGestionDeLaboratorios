import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation, Outlet } from "react-router-dom";
import { ThemeProvider, CssBaseline } from "@mui/material";
import { theme } from "./theme";
import { Navbar } from "./components/Navbar";
import { SnackbarProvider } from "./components/SnackbarGlobal";
import { FormPedido } from "./pages/FormPedido/FormPedido";
import { ListaPedidos } from "./pages/ListaPedidos";
import { DetallePedido } from "./pages/DetallePedido";
import { EvaluacionPedido } from "./pages/EvaluacionPedido";
import { CalendarioReservas } from "./pages/CalendarioReservas";
import { TareasPedido } from "./pages/TareasPedido";
import { GestionRecursos } from "./pages/GestionRecursos";
import { DetalleRecurso } from "./pages/DetalleRecurso";
import { HistorialStock } from "./pages/HistorialStock";
import { HistorialEquipo } from "./pages/HistorialEquipo";
import { GestionUsuarios } from "./pages/GestionUsuarios";
import { ListaActividades } from "./pages/ListaActividades";
import { FormActividad } from "./pages/FormActividad";
import { EdicionPedido } from "./pages/EdicionPedido/EdicionPedido";
import { PostClase } from "./pages/PostClase";
import { EquiposMantenimiento } from "./pages/EquiposMantenimiento";
import { Login } from "./pages/Login";
import { MantenimientoPedidos } from "./pages/MantenimientoPedidos";
import { MisPedidos } from "./pages/MisPedidos";
import { ProtectedRoute } from "./components/ProtectedRoute";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function AppLayout() {
  const location = useLocation();

  return (
    <>
      <ScrollToTop />
      <Navbar />
      <div
        key={location.pathname}
        style={{ animation: 'fadeIn 0.12s ease-out', willChange: 'opacity' }}
      >
        <Outlet />
      </div>
    </>
  );
}

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <SnackbarProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />

          <Route element={<AppLayout />}>
            <Route
              path="/docente"
              element={
                <ProtectedRoute allowedRoles="Docente">
                  <Navigate to="/docente/mis-pedidos" replace />
                </ProtectedRoute>
              }
            />
            <Route
              path="/docente/nuevo"
              element={
                <ProtectedRoute allowedRoles="Docente">
                  <FormPedido />
                </ProtectedRoute>
              }
            />
            <Route
              path="/docente/mis-pedidos"
              element={
                <ProtectedRoute allowedRoles="Docente">
                  <MisPedidos />
                </ProtectedRoute>
              }
            />
            <Route
              path="/mantenimiento"
              element={
                <ProtectedRoute allowedRoles="Mantenimiento">
                  <Navigate to="/mantenimiento/pedidos" replace />
                </ProtectedRoute>
              }
            />
            <Route
              path="/mantenimiento/pedidos"
              element={
                <ProtectedRoute allowedRoles="Mantenimiento">
                  <MantenimientoPedidos />
                </ProtectedRoute>
              }
            />
            <Route
              path="/mantenimiento/equipos"
              element={
                <ProtectedRoute allowedRoles="Mantenimiento">
                  <EquiposMantenimiento />
                </ProtectedRoute>
              }
            />
            <Route
              path="/mantenimiento/tareas"
              element={
                <ProtectedRoute allowedRoles="Mantenimiento">
                  <TareasPedido />
                </ProtectedRoute>
              }
            />
            <Route
              path="/gestor"
              element={
                <ProtectedRoute allowedRoles="Gestor">
                  <Navigate to="/pedidos" replace />
                </ProtectedRoute>
              }
            />
            <Route
              path="/nuevo-pedido"
              element={
                <ProtectedRoute allowedRoles="Gestor">
                  <FormPedido />
                </ProtectedRoute>
              }
            />
            <Route
              path="/pedidos"
              element={
                <ProtectedRoute allowedRoles="Gestor">
                  <ListaPedidos />
                </ProtectedRoute>
              }
            />
            <Route
              path="/pedidos/:id/evaluacion"
              element={
                <ProtectedRoute allowedRoles="Gestor">
                  <EvaluacionPedido />
                </ProtectedRoute>
              }
            />
            <Route
              path="/pedidos/:id/editar"
              element={
                <ProtectedRoute allowedRoles={['Docente', 'Gestor']}>
                  <EdicionPedido />
                </ProtectedRoute>
              }
            />
            <Route
              path="/pedidos/:id"
              element={
                <ProtectedRoute>
                  <DetallePedido />
                </ProtectedRoute>
              }
            />
            <Route
              path="/pedidos/:id/post-clase"
              element={
                <ProtectedRoute allowedRoles={['Mantenimiento', 'Gestor']}>
                  <PostClase />
                </ProtectedRoute>
              }
            />
            <Route
              path="/pedidos/:id/tareas"
              element={
                <ProtectedRoute allowedRoles={['Mantenimiento', 'Gestor']}>
                  <TareasPedido />
                </ProtectedRoute>
              }
            />
            <Route
              path="/reservas"
              element={
                <ProtectedRoute allowedRoles="Gestor">
                  <CalendarioReservas />
                </ProtectedRoute>
              }
            />
            <Route
              path="/gestion-recursos"
              element={
                <ProtectedRoute allowedRoles="Gestor">
                  <GestionRecursos />
                </ProtectedRoute>
              }
            />
            <Route
              path="/recurso/:id"
              element={
                <ProtectedRoute allowedRoles="Gestor">
                  <DetalleRecurso />
                </ProtectedRoute>
              }
            />
            <Route
              path="/historial/:id"
              element={
                <ProtectedRoute allowedRoles="Gestor">
                  <HistorialStock />
                </ProtectedRoute>
              }
            />
            <Route
              path="/equipos/:id/historial"
              element={
                <ProtectedRoute allowedRoles="Gestor">
                  <HistorialEquipo />
                </ProtectedRoute>
              }
            />
            <Route
              path="/gestion-usuarios"
              element={
                <ProtectedRoute allowedRoles="Gestor">
                  <GestionUsuarios />
                </ProtectedRoute>
              }
            />
            <Route
              path="/actividades"
              element={
                <ProtectedRoute allowedRoles="Gestor">
                  <ListaActividades />
                </ProtectedRoute>
              }
            />
            <Route
              path="/actividades/nueva"
              element={
                <ProtectedRoute allowedRoles="Gestor">
                  <FormActividad />
                </ProtectedRoute>
              }
            />
            <Route
              path="/actividades/:id/editar"
              element={
                <ProtectedRoute allowedRoles="Gestor">
                  <FormActividad />
                </ProtectedRoute>
              }
            />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      </SnackbarProvider>
    </ThemeProvider>
  );
}

export default App;
