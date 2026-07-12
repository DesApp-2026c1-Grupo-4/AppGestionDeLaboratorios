import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { ForgotPasswordDialog } from "../../components/Login/ForgotPasswordDialog";

const mockMostrarSnackbar = vi.fn();
vi.mock("../../hooks/useSnackbar", () => ({
  useSnackbar: () => ({ mostrarSnackbar: mockMostrarSnackbar }),
}));

vi.mock("@mui/icons-material/LockResetOutlined", () => ({
  default: () => null,
}));

const mockForgotPassword = vi.fn();
const mockResetPassword = vi.fn();
vi.mock("../../utils/auth", () => ({
  forgotPassword: (...args: any[]) => mockForgotPassword(...args),
  resetPassword: (...args: any[]) => mockResetPassword(...args),
}));

const onClose = vi.fn();

describe("ForgotPasswordDialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("no renderiza nada cuando open es false", () => {
    const { container } = render(<ForgotPasswordDialog open={false} onClose={onClose} />);
    expect(container.textContent).toBe("");
  });

  it("muestra el dialogo cuando open es true", () => {
    render(<ForgotPasswordDialog open={true} onClose={onClose} />);
    expect(screen.getByText("Restablecer contraseña")).toBeInTheDocument();
    expect(screen.getByText("Ingresa tu email y te enviaremos instrucciones para restablecer tu contraseña.")).toBeInTheDocument();
  });

  it("valida email vacio y muestra error", async () => {
    const user = userEvent.setup();
    render(<ForgotPasswordDialog open={true} onClose={onClose} />);
    await user.click(screen.getByRole("button", { name: /Enviar instrucciones/ }));
    expect(mockMostrarSnackbar).toHaveBeenCalledWith("Ingresa un email válido", "error");
  });

  it("valida email invalido y muestra error", async () => {
    const user = userEvent.setup();
    render(<ForgotPasswordDialog open={true} onClose={onClose} />);
    const emailInput = screen.getByLabelText("Email");
    await user.type(emailInput, "invalido");
    await user.click(screen.getByRole("button", { name: /Enviar instrucciones/ }));
    expect(mockMostrarSnackbar).toHaveBeenCalledWith("Ingresa un email válido", "error");
  });

  it("llama forgotPassword con email valido y pasa al paso reset", async () => {
    mockForgotPassword.mockResolvedValue({ message: "ok" });
    const user = userEvent.setup();
    render(<ForgotPasswordDialog open={true} onClose={onClose} />);
    const emailInput = screen.getByLabelText("Email");
    await user.type(emailInput, "test@test.com");
    await user.click(screen.getByRole("button", { name: /Enviar instrucciones/ }));
    expect(mockForgotPassword).toHaveBeenCalledWith("test@test.com");
    await waitFor(() => {
      expect(document.body.textContent).toContain("Nueva contraseña");
    });
  });

  it("maneja error en forgotPassword", async () => {
    mockForgotPassword.mockRejectedValue(new Error("fail"));
    const user = userEvent.setup();
    render(<ForgotPasswordDialog open={true} onClose={onClose} />);
    const emailInput = screen.getByLabelText("Email");
    await user.type(emailInput, "test@test.com");
    await user.click(screen.getByRole("button", { name: /Enviar instrucciones/ }));
    await waitFor(() => {
      expect(mockMostrarSnackbar).toHaveBeenCalledWith("Error al solicitar restablecimiento", "error");
    });
  });

  it("valida contraseña corta en paso reset", async () => {
    mockForgotPassword.mockResolvedValue({ message: "ok" });
    const user = userEvent.setup();
    render(<ForgotPasswordDialog open={true} onClose={onClose} />);
    const emailInput = screen.getByLabelText("Email");
    await user.type(emailInput, "test@test.com");
    await user.click(screen.getByRole("button", { name: /Enviar instrucciones/ }));
    await waitFor(() => {
      expect(document.body.textContent).toContain("Nueva contraseña");
    });
    await user.click(screen.getByRole("button", { name: /Restablecer contraseña/ }));
    expect(mockMostrarSnackbar).toHaveBeenCalledWith("La contraseña debe tener al menos 6 caracteres", "error");
  });

  it("llama resetPassword y cierra el dialogo", async () => {
    mockForgotPassword.mockResolvedValue({ message: "ok" });
    mockResetPassword.mockResolvedValue({ message: "ok" });
    const user = userEvent.setup();
    render(<ForgotPasswordDialog open={true} onClose={onClose} />);
    const emailInput = screen.getByLabelText("Email");
    await user.type(emailInput, "test@test.com");
    await user.click(screen.getByRole("button", { name: /Enviar instrucciones/ }));
    const passInputs = await screen.findAllByLabelText("Nueva contraseña");
    const passInput = passInputs.find((el) => el.tagName === "INPUT")!;
    await user.type(passInput, "newpassword");
    await user.click(screen.getByRole("button", { name: /Restablecer contraseña/ }));
    expect(mockResetPassword).toHaveBeenCalledWith("test@test.com", "newpassword");
    await waitFor(() => {
      expect(mockMostrarSnackbar).toHaveBeenCalledWith("Contraseña actualizada correctamente", "success");
    });
    expect(onClose).toHaveBeenCalled();
  });

  it("maneja error en resetPassword", async () => {
    mockForgotPassword.mockResolvedValue({ message: "ok" });
    mockResetPassword.mockRejectedValue(new Error("fail"));
    const user = userEvent.setup();
    render(<ForgotPasswordDialog open={true} onClose={onClose} />);
    const emailInput = screen.getByLabelText("Email");
    await user.type(emailInput, "test@test.com");
    await user.click(screen.getByRole("button", { name: /Enviar instrucciones/ }));
    const passInputs = await screen.findAllByLabelText("Nueva contraseña");
    const passInput = passInputs.find((el) => el.tagName === "INPUT")!;
    await user.type(passInput, "newpassword");
    await user.click(screen.getByRole("button", { name: /Restablecer contraseña/ }));
    await waitFor(() => {
      expect(mockMostrarSnackbar).toHaveBeenCalledWith("Error al restablecer la contraseña", "error");
    });
  });

  it("cierra el dialogo con boton Cancelar", async () => {
    const user = userEvent.setup();
    render(<ForgotPasswordDialog open={true} onClose={onClose} />);
    await user.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onClose).toHaveBeenCalled();
  });
});
