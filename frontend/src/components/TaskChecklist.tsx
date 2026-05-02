import React, { useState } from 'react';

interface Tarea {
  id: number;
  descripcion: string;
  completada: boolean;
  estado: string;
  fecha: string;
  notas: string;
}

interface Props {
  estado: string;
}

export const TaskChecklist: React.FC<Props> = ({ estado }) => {
  const [tareas, setTareas] = useState<Tarea[]>([
    {
      id: 1,
      descripcion: 'Acondicionar tubos de ensayo',
      completada: false,
      estado: 'En curso',
      fecha: '01 May',
      notas: 'Elementos listos'
    },
    {
      id: 2,
      descripcion: 'Preparar reactivos básicos',
      completada: true,
      estado: 'Listo',
      fecha: '02 May',
      notas: 'Completado'
    }
  ]);

  if (estado !== 'Aceptado') return null;

  return (
    <div className="card">
      {/* HEADER */}
      <div className="card-header">
        <h2 className="section-title">
          📋 Tareas de preparación
        </h2>

        <button className="add-btn">+ Agregar tarea</button>
      </div>

      {/* TABLA */}
      <table>
        <thead>
          <tr>
            <th></th>
            <th>Tarea</th>
            <th>Estado</th>
            <th>Vencimiento</th>
            <th>Notas</th>
          </tr>
        </thead>

        <tbody>
          {tareas.map((t) => (
            <tr key={t.id}>
              <td>
                <input
                  type="checkbox"
                  checked={t.completada}
                  onChange={() =>
                    setTareas(
                      tareas.map((item) =>
                        item.id === t.id
                          ? { ...item, completada: !item.completada }
                          : item
                      )
                    )
                  }
                />
              </td>

              <td>{t.descripcion}</td>

              <td>
                <span
                  className={`status ${
                    t.estado === 'Listo'
                      ? 'green-status'
                      : 'orange'
                  }`}
                >
                  {t.estado}
                </span>
              </td>

              <td>{t.fecha}</td>

              <td>{t.notas}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};