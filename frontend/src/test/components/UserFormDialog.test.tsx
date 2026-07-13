import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { UserFormDialog } from "../../components/UserManagement/UserFormDialog";

const mockOnSave = vi.fn();
const mockOnClose = vi.fn();

const defaultProps = {
  open: true,
  user: null,
  onClose: mockOnClose,
  onSave: mockOnSave,
};

const editUser = {
  id: 1,
  nombre: "Juan",
  apellido: "Perez",
  email: "juan@test.com",
  rol: "Docente",
  activo: true,
  creadoEn: "2024-01-01",
};

describe("UserFormDialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("muestra titulo Crear Usuario en modo creacion", () => {
    render(<UserFormDialog {...defaultProps} />);
    expect(screen.getByText("Crear Usuario")).toBeInTheDocument();
  });

  it("muestra titulo Editar Usuario en modo edicion", () => {
    render(<UserFormDialog {...defaultProps} user={editUser} />);
    expect(screen.getByText("Editar Usuario")).toBeInTheDocument();
  });

  it("no renderiza nada cuando open es false", () => {
    const { container } = render(<UserFormDialog {...defaultProps} open={false} />);
    expect(container.textContent).toBe("");
  });

  it("precarga datos del usuario en modo edicion", async () => {
    render(<UserFormDialog {...defaultProps} user={editUser} />);
    await waitFor(() => {
      expect(screen.getByLabelText("Nombre")).toHaveValue("Juan");
      expect(screen.getByLabelText("Apellido")).toHaveValue("Perez");
      expect(screen.getByLabelText("Email")).toHaveValue("juan@test.com");
    });
  });

  it("muestra campos de contraseña solo en creacion", () => {
    render(<UserFormDialog {...defaultProps} />);
    expect(screen.getByLabelText("Contraseña")).toBeInTheDocument();
    expect(screen.getByLabelText("Confirmar contraseña")).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: /Rol/i })).toBeInTheDocument();
  });

  it("oculta campos de contraseña y rol en edicion", () => {
    render(<UserFormDialog {...defaultProps} user={editUser} />);
    expect(screen.queryByLabelText("Contraseña")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Confirmar contraseña")).not.toBeInTheDocument();
    expect(screen.queryByRole("combobox", { name: /Rol/i })).not.toBeInTheDocument();
  });

  it("llama onClose al cancelar", async () => {
    const user = userEvent.setup();
    render(<UserFormDialog {...defaultProps} />);
    await user.click(screen.getByText("Cancelar"));
    expect(mockOnClose).toHaveBeenCalled();
  });

  it("llama onSave con datos en creacion", async () => {
    const user = userEvent.setup();
    render(<UserFormDialog {...defaultProps} />);
    await user.type(screen.getByLabelText("Nombre"), "Ana");
    await user.type(screen.getByLabelText("Apellido"), "Lopez");
    await user.type(screen.getByLabelText("Email"), "ana@test.com");
    await user.type(screen.getByLabelText("Contraseña"), "pass123");
    await user.type(screen.getByLabelText("Confirmar contraseña"), "pass123");
    await user.click(screen.getByText("Crear"));
    expect(mockOnSave).toHaveBeenCalledWith({
      nombre: "Ana",
      apellido: "Lopez",
      email: "ana@test.com",
      password: "pass123",
      rol: "Docente",
    });
    expect(mockOnClose).toHaveBeenCalled();
  });

  it("llama onSave con datos en edicion", async () => {
    const user = userEvent.setup();
    render(<UserFormDialog {...defaultProps} user={editUser} />);
    await waitFor(() => expect(screen.getByLabelText("Nombre")).toHaveValue("Juan"));
    await user.clear(screen.getByLabelText("Nombre"));
    await user.type(screen.getByLabelText("Nombre"), "Juan Carlos");
    await user.click(screen.getByText("Guardar cambios"));
    expect(mockOnSave).toHaveBeenCalledWith({
      nombre: "Juan Carlos",
      apellido: "Perez",
      email: "juan@test.com",
    }, 1);
    expect(mockOnClose).toHaveBeenCalled();
  });

  it("muestra error si falta nombre", async () => {
    const user = userEvent.setup();
    render(<UserFormDialog {...defaultProps} />);
    await user.type(screen.getByLabelText("Apellido"), "Lopez");
    await user.type(screen.getByLabelText("Email"), "ana@test.com");
    await user.type(screen.getByLabelText("Contraseña"), "pass123");
    await user.type(screen.getByLabelText("Confirmar contraseña"), "pass123");
    await user.click(screen.getByText("Crear"));
    await waitFor(() => {
      expect(screen.getByText("Requerido")).toBeInTheDocument();
    });
    expect(mockOnSave).not.toHaveBeenCalled();
  });

  it("muestra error si las contraseñas no coinciden", async () => {
    const user = userEvent.setup();
    render(<UserFormDialog {...defaultProps} />);
    await user.type(screen.getByLabelText("Nombre"), "Ana");
    await user.type(screen.getByLabelText("Apellido"), "Lopez");
    await user.type(screen.getByLabelText("Email"), "ana@test.com");
    await user.type(screen.getByLabelText("Contraseña"), "pass123");
    await user.type(screen.getByLabelText("Confirmar contraseña"), "different");
    await user.click(screen.getByText("Crear"));
    await waitFor(() => {
      expect(screen.getByText("Las contraseñas no coinciden")).toBeInTheDocument();
    });
    expect(mockOnSave).not.toHaveBeenCalled();
  });

  it("muestra error si email es invalido", async () => {
    const user = userEvent.setup();
    render(<UserFormDialog {...defaultProps} />);
    await user.type(screen.getByLabelText("Nombre"), "Ana");
    await user.type(screen.getByLabelText("Apellido"), "Lopez");
    await user.type(screen.getByLabelText("Email"), "invalido");
    await user.type(screen.getByLabelText("Contraseña"), "pass123");
    await user.type(screen.getByLabelText("Confirmar contraseña"), "pass123");
    await user.click(screen.getByText("Crear"));
    await waitFor(() => {
      expect(screen.getByText("Email inválido")).toBeInTheDocument();
    });
    expect(mockOnSave).not.toHaveBeenCalled();
  });

  it("muestra error si contraseña es corta", async () => {
    const user = userEvent.setup();
    render(<UserFormDialog {...defaultProps} />);
    await user.type(screen.getByLabelText("Nombre"), "Ana");
    await user.type(screen.getByLabelText("Apellido"), "Lopez");
    await user.type(screen.getByLabelText("Email"), "ana@test.com");
    await user.type(screen.getByLabelText("Contraseña"), "12345");
    await user.type(screen.getByLabelText("Confirmar contraseña"), "12345");
    await user.click(screen.getByText("Crear"));
    await waitFor(() => {
      expect(screen.getByText("Mínimo 6 caracteres")).toBeInTheDocument();
    });
    expect(mockOnSave).not.toHaveBeenCalled();
  });

  it("toggle visibilidad de contraseña", async () => {
    const user = userEvent.setup();
    render(<UserFormDialog {...defaultProps} />);
    const passwordInput = screen.getByLabelText("Contraseña");
    expect(passwordInput).toHaveAttribute("type", "password");
    const toggleButtons = screen.getAllByRole("button");
    const visibilityBtn = toggleButtons.find((b) =>
      b.querySelector('[data-testid="visibility-outlined-icon"]')
    );
    if (visibilityBtn) {
      await user.click(visibilityBtn);
      expect(passwordInput).toHaveAttribute("type", "text");
    }
  });
});
