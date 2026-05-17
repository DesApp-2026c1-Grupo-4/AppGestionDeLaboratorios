import { Navigate } from "react-router-dom";
import { ListaPedidos } from "./ListaPedidos";
import { getCurrentUser } from "../utils/auth";

export function MisPedidos() {
  const user = getCurrentUser();

  if (!user || user.role !== "Docente" || !user.docenteId) {
    return <Navigate to="/login" replace />;
  }

  return (
    <ListaPedidos docenteId={user.docenteId} title={`Listado de pedidos de ${user.docenteNombre ?? "Docente"}`} />
  );
}
