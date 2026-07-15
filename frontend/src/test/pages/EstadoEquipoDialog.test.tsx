import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { EstadoEquipoDialog } from "../../components/PostClase/EstadoEquipoDialog";

vi.mock("@mui/icons-material", () => ({
  Warning: () => null,
  Build: () => null,
  Delete: () => null,
  CloseOutlined: () => <span data-testid="close-outlined-icon" />,
  DeleteOutlined: () => <span data-testid="delete-outlined-icon" />,
  BuildOutlined: () => <span data-testid="build-outlined-icon" />,
  WarningOutlined: () => <span data-testid="warning-outlined-icon" />,
  EditOutlined: () => <span data-testid="edit-outlined-icon" />,
}));

const instanciaMock = { id: 7, recurso_id: 3, estado: "disponible" as const };

const historialMock = {
  id: 1,
  equipoId: 7,
  pedidoId: 12,
  estadoNuevo: "mantenimiento",
  comentario: "Ruido extraño",
  createdAt: "2026-06-01T10:00:00Z",
  updatedAt: "2026-06-01T10:00:00Z",
};

describe("EstadoEquipoDialog", () => {
  it("retorna null si instancia es null", () => {
    const { container } = render(
      <EstadoEquipoDialog
        open={true}
        instancia={null}
        nombreTipo="Microscopio"
        onClose={vi.fn()}
        onConfirmar={vi.fn()}
        onEliminar={vi.fn()}
      />
    );
    expect(container.innerHTML).toBe("");
  });

  it("muestra título 'Reportar estado' cuando no hay historialEditando", () => {
    render(
      <EstadoEquipoDialog
        open={true}
        instancia={instanciaMock}
        nombreTipo="Microscopio"
        onClose={vi.fn()}
        onConfirmar={vi.fn()}
        onEliminar={vi.fn()}
      />
    );
    expect(screen.getByText(/Reportar estado/)).toBeInTheDocument();
    expect(screen.getByText(/Microscopio #7/)).toBeInTheDocument();
  });

  it("muestra título 'Editar reporte' cuando hay historialEditando", () => {
    render(
      <EstadoEquipoDialog
        open={true}
        instancia={instanciaMock}
        nombreTipo="Microscopio"
        historialEditando={historialMock}
        onClose={vi.fn()}
        onConfirmar={vi.fn()}
        onEliminar={vi.fn()}
      />
    );
    expect(screen.getByText(/Editar reporte/)).toBeInTheDocument();
  });

  it("permite seleccionar estado en ToggleButtonGroup", async () => {
    const user = userEvent.setup();
    render(
      <EstadoEquipoDialog
        open={true}
        instancia={instanciaMock}
        nombreTipo="Microscopio"
        onClose={vi.fn()}
        onConfirmar={vi.fn()}
        onEliminar={vi.fn()}
      />
    );
    const mantenimientoBtn = screen.getByRole("button", { name: /Mantenimiento/i });
    const fueraServicioBtn = screen.getByRole("button", { name: /Fuera de servicio/i });

    expect(mantenimientoBtn).toHaveAttribute("aria-pressed", "true");
    await user.click(fueraServicioBtn);
    expect(fueraServicioBtn).toHaveAttribute("aria-pressed", "true");
    expect(mantenimientoBtn).toHaveAttribute("aria-pressed", "false");
  });

  it("llama a onConfirmar con estado y comentario", async () => {
    const user = userEvent.setup();
    const onConfirmar = vi.fn();
    render(
      <EstadoEquipoDialog
        open={true}
        instancia={instanciaMock}
        nombreTipo="Microscopio"
        onClose={vi.fn()}
        onConfirmar={onConfirmar}
        onEliminar={vi.fn()}
      />
    );
    const comentarioInput = screen.getByLabelText(/Comentario/i);
    await user.type(comentarioInput, "Revisar motor");

    await user.click(screen.getByRole("button", { name: /Confirmar/i }));
    expect(onConfirmar).toHaveBeenCalledWith("mantenimiento", "Revisar motor");
  });

  it("llama a onConfirmar sin comentario si está vacío", async () => {
    const user = userEvent.setup();
    const onConfirmar = vi.fn();
    render(
      <EstadoEquipoDialog
        open={true}
        instancia={instanciaMock}
        nombreTipo="Microscopio"
        onClose={vi.fn()}
        onConfirmar={onConfirmar}
        onEliminar={vi.fn()}
      />
    );
    await user.click(screen.getByRole("button", { name: /Confirmar/i }));
    expect(onConfirmar).toHaveBeenCalledWith("mantenimiento", null);
  });

  it("muestra botón 'Eliminar' solo en edición", () => {
    const { rerender } = render(
      <EstadoEquipoDialog
        open={true}
        instancia={instanciaMock}
        nombreTipo="Microscopio"
        onClose={vi.fn()}
        onConfirmar={vi.fn()}
        onEliminar={vi.fn()}
      />
    );
    expect(screen.queryByText(/Eliminar/i)).not.toBeInTheDocument();

    rerender(
      <EstadoEquipoDialog
        open={true}
        instancia={instanciaMock}
        nombreTipo="Microscopio"
        historialEditando={historialMock}
        onClose={vi.fn()}
        onConfirmar={vi.fn()}
        onEliminar={vi.fn()}
      />
    );
    expect(screen.getByText(/Eliminar/i)).toBeInTheDocument();
  });

  it("llama a onEliminar con historialEditando.id al hacer clic en Eliminar", async () => {
    const user = userEvent.setup();
    const onEliminar = vi.fn();
    render(
      <EstadoEquipoDialog
        open={true}
        instancia={instanciaMock}
        nombreTipo="Microscopio"
        historialEditando={historialMock}
        onClose={vi.fn()}
        onConfirmar={vi.fn()}
        onEliminar={onEliminar}
      />
    );
    await user.click(screen.getByText(/Eliminar/i));
    expect(onEliminar).toHaveBeenCalledWith(1);
  });

  it("llama a onClose al hacer clic en el botón cerrar", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <EstadoEquipoDialog
        open={true}
        instancia={instanciaMock}
        nombreTipo="Microscopio"
        onClose={onClose}
        onConfirmar={vi.fn()}
        onEliminar={vi.fn()}
      />
    );
    // Click the close button in the dialog title
    await user.click(screen.getByTestId("close-outlined-icon"));
    expect(onClose).toHaveBeenCalledOnce();
  });
});
