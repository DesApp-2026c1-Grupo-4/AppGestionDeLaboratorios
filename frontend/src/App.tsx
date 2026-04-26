import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider, CssBaseline } from "@mui/material";
import { theme } from "./theme";
import { Navbar } from "./components/Navbar";
import { Inicio } from "./pages/Inicio/Inicio";
import { FormPedido } from "./pages/FormPedido/FormPedido";
import { ListaPedidos } from "./pages/ListaPedidos";
import { DetallePedido } from "./pages/DetallePedido";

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
          <Route path="/pedidos/:id" element={<DetallePedido />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;