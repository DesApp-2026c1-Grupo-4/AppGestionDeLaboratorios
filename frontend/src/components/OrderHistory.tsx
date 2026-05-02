import React from 'react';

interface Evento {
  id: number;
  fecha: string;
  accion: string;
  usuario: string;
}

export const OrderHistory: React.FC<{ historial: Evento[] }> = ({ historial }) => {
  return (
    <div className="card">
     <h2 className="section-title green">
  🕘 Historial de cambios
</h2>
      <div className="timeline">
        {historial.map((evento) => (
          <div key={evento.id} className="timeline-item">
            <div className="date">{evento.fecha}</div>

            <div className="event">{evento.accion}</div>

            <div className="user">
              👤 Realizado por: {evento.usuario}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};