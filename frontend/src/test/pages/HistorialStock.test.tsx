import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, beforeEach, vi, expect } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { HistorialStock } from '../../pages/HistorialStock';

// Mock API
vi.mock('../../services/api', () => ({
  apiRecursos: { getById: vi.fn() },
  apiStock: { getHistorial: vi.fn() },
}));

import { apiRecursos, apiStock } from '../../services/api';

// Mock common MUI icons used by components to avoid loading many files during tests
vi.mock('@mui/icons-material', () => ({
  ArrowBack: () => null,
  Inventory2Outlined: () => null,
  ScienceOutlined: () => null,
  Add: () => null,
  AddCircleOutlined: () => null,
  DeleteOutlined: () => null,
  Edit: () => null,
  RemoveCircleOutlined: () => null,
  History: () => null,
}));

const mockRecurso = { id: 1, nombre: 'Recurso A', tipo: { id: 1, nombre: 'Material' }, edificio: { id: 1, nombre: 'E' }, unidad: 'unidad' };
const mockMov = [{ id: 1, recursoId: 1, cantidad: 10, tipo: 'ingreso', fecha: new Date().toISOString() }];

describe('HistorialStock', () => {
  beforeEach(() => {
    (apiRecursos.getById as any).mockResolvedValue(mockRecurso);
    (apiStock.getHistorial as any).mockResolvedValue(mockMov);
  });

  it('muestra spinner y luego el nombre del recurso', async () => {
    render(
      <MemoryRouter initialEntries={["/historial/1"]}>
        <Routes>
          <Route path="/historial/:id" element={<HistorialStock />} />
        </Routes>
      </MemoryRouter>
    );

    // Spinner visible inicialmente
    expect(screen.getByRole('progressbar')).toBeInTheDocument();

    // Luego debe aparecer el recurso
    await waitFor(() => expect(screen.getByText('Recurso A')).toBeInTheDocument());
  });
});
