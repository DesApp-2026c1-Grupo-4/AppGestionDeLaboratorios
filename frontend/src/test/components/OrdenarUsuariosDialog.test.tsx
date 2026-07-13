import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { OrdenarUsuariosDialog } from "../../components/UserManagement/OrdenarUsuariosDialog";

const mockOnChange = vi.fn();
const mockOnClose = vi.fn();
const mockOnClear = vi.fn();

const defaultProps = {
  open: true,
  onClose: mockOnClose,
  field: "nombre" as const,
  direction: "asc" as const,
  onChange: mockOnChange,
  onClear: mockOnClear,
};

describe("OrdenarUsuariosDialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("muestra el dialogo con las opciones de ordenamiento", () => {
    render(<OrdenarUsuariosDialog {...defaultProps} />);
    expect(screen.getByText("Ordenar usuarios")).toBeInTheDocument();
    expect(screen.getByText("Nombre")).toBeInTheDocument();
    expect(screen.getByText("Apellido")).toBeInTheDocument();
    expect(screen.getByText("Rol")).toBeInTheDocument();
    expect(screen.getByText("Estado")).toBeInTheDocument();
    expect(screen.getByText("Creación")).toBeInTheDocument();
  });

  it("no renderiza cuando open es false", () => {
    const { container } = render(<OrdenarUsuariosDialog {...defaultProps} open={false} />);
    expect(container.textContent).toBe("");
  });

  it("llama onChange al seleccionar una opcion", async () => {
    const user = userEvent.setup();
    render(<OrdenarUsuariosDialog {...defaultProps} />);
    await user.click(screen.getByText("Apellido"));
    expect(mockOnChange).toHaveBeenCalledWith("apellido", "asc");
  });

  it("llama onClear al limpiar", async () => {
    const user = userEvent.setup();
    render(<OrdenarUsuariosDialog {...defaultProps} />);
    const limpiarButton = screen.getByText("Limpiar todo");
    await user.click(limpiarButton);
    expect(mockOnClear).toHaveBeenCalled();
  });
});
