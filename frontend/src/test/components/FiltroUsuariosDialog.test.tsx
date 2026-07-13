import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { FiltroUsuariosDialog } from "../../components/UserManagement/FiltroUsuariosDialog";

const user = userEvent.setup({ pointerEventsCheck: 0 });

const mockOnApply = vi.fn();
const mockOnClose = vi.fn();
const mockOnClear = vi.fn();

const defaultProps = {
  open: true,
  onClose: mockOnClose,
  onApply: mockOnApply,
  onClear: mockOnClear,
};

describe("FiltroUsuariosDialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("muestra el dialogo cuando open es true", () => {
    render(<FiltroUsuariosDialog {...defaultProps} />);
    expect(screen.getByText("Filtrar usuarios")).toBeInTheDocument();
  });

  it("no renderiza cuando open es false", () => {
    const { container } = render(<FiltroUsuariosDialog {...defaultProps} open={false} />);
    expect(container.textContent).toBe("");
  });

  it("filtra por rol al seleccionarlo y aplicar", async () => {
    render(<FiltroUsuariosDialog {...defaultProps} />);
    await user.click(screen.getByText("Docente"));
    await user.click(screen.getByText("Filtrar"));
    expect(mockOnApply).toHaveBeenCalledWith("Docente", undefined);
  });

  it("filtra por estado al seleccionarlo y aplicar", async () => {
    render(<FiltroUsuariosDialog {...defaultProps} />);
    await user.click(screen.getByText("Activo"));
    await user.click(screen.getByText("Filtrar"));
    expect(mockOnApply).toHaveBeenCalledWith(undefined, "activo");
  });

  it("limpia filtros con boton limpiar", async () => {
    render(<FiltroUsuariosDialog {...defaultProps} />);
    await user.click(screen.getByText("Docente"));
    await user.click(screen.getByText("Inactivo"));
    await user.click(screen.getByText("Limpiar todo"));
    expect(mockOnClear).toHaveBeenCalled();
    expect(screen.getByText("Filtrar")).toBeDisabled();
  });

  it("inicializa con valores iniciales", () => {
    render(
      <FiltroUsuariosDialog
        {...defaultProps}
        initialRol="Mantenimiento"
        initialEstado="inactivo"
      />
    );
    expect(screen.getByText("Mantenimiento")).toBeInTheDocument();
    expect(screen.getByText("Inactivo")).toBeInTheDocument();
  });
});
