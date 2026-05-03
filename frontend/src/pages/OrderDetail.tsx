import React from 'react';
import '../styles/order.css';
import { TaskChecklist } from '../components/TaskChecklist';
import { OrderHistory } from '../components/OrderHistory';

const OrderDetail = () => {
  // Datos de ejemplo que luego vendrán de tu backend
  const pedido = {
    id: "2026-001",
    estado: "Aceptado", // Cambia a "Pendiente" para ver cómo desaparece el checklist
    historial: [
      { id: 1, fecha: "01/05/2026 10:00", accion: "Pedido Creado", usuario: "Docente Química" },
      { id: 2, fecha: "02/05/2026 14:30", accion: "Pedido Aprobado", usuario: "Gestión Lab" }
    ]
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <header className="mb-8 border-b pb-4">
        <h1 className="text-2xl font-black text-blue-900">Detalle de la Reserva #{pedido.id}</h1>
        <p className="text-gray-500">Estado actual: 
          <span className={`ml-2 px-3 py-1 rounded-full text-xs font-bold ${pedido.estado === 'Aceptado' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
            {pedido.estado}
          </span>
        </p>
      </header>

      {/* Tu parte: Checklist de Tareas */}
      <TaskChecklist estado={pedido.estado} />

      {/* Tu parte: Historial de Cambios */}
      <OrderHistory historial={pedido.historial} />
    </div>
  );
};

export default OrderDetail;