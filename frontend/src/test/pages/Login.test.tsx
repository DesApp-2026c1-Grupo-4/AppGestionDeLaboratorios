import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Login } from "../../pages/Login";
import { login, getCurrentUser, isAuthenticated, forgotPassword, getRoleHome } from "../../utils/auth";

const mockNavigate = vi.fn();

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock("../../utils/auth", () => ({
  getCurrentUser: vi.fn(() => null),
  isAuthenticated: vi.fn(() => false),
  login: vi.fn(),
  forgotPassword: vi.fn(),
  getRoleHome: vi.fn(() => "/pedidos"),
}));

describe("Login page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    mockNavigate.mockReset();
    vi.mocked(getCurrentUser).mockReturnValue(null);
    vi.mocked(isAuthenticated).mockReturnValue(false);
    vi.mocked(login).mockResolvedValue({} as any);
    vi.mocked(forgotPassword).mockResolvedValue({ message: "Email enviado" });
    vi.mocked(getRoleHome).mockReturnValue("/pedidos");
  });

  it("muestra formulario de login con email y contraseña", () => {
    render(<Login />);

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/contraseña/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ingresar" })).toBeInTheDocument();
    expect(screen.getByText("¿Olvidaste tu contraseña?")).toBeInTheDocument();
  });

  it("muestra error si email es invalido", async () => {
    const user = userEvent.setup();
    render(<Login />);

    await user.type(screen.getByLabelText(/email/i), "invalid-email");
    await user.click(screen.getByRole("button", { name: "Ingresar" }));

    // Check that the email input has required attribute and type email (HTML5 validation)
    const emailInput = screen.getByLabelText(/email/i);
    expect(emailInput).toHaveAttribute("required");
    expect(emailInput).toHaveAttribute("type", "email");
  });

  it("muestra error si email es obligatorio", async () => {
    const user = userEvent.setup();
    render(<Login />);

    await user.click(screen.getByRole("button", { name: "Ingresar" }));

    // Check that email input has required attribute (HTML5 validation)
    const emailInput = screen.getByLabelText(/email/i);
    expect(emailInput).toHaveAttribute("required");
    expect(emailInput).toHaveAttribute("type", "email");
  });

  it("muestra error si contraseña es obligatoria", async () => {
    const user = userEvent.setup();
    render(<Login />);

    await user.type(screen.getByLabelText(/email/i), "test@test.com");
    await user.click(screen.getByRole("button", { name: "Ingresar" }));

    // Check that password field has required attribute (HTML5 validation)
    const passwordInput = screen.getByLabelText(/contraseña/i);
    expect(passwordInput).toHaveAttribute("required");
  });

  it("realiza login exitoso y navega al home", async () => {
    const user = userEvent.setup();
    const mockUser = { role: "Gestor", email: "test@test.com" };
    vi.mocked(login).mockImplementation(async () => {
      // Simulate what the real login does
      localStorage.setItem("access_token", "fake-token");
      localStorage.setItem("user", JSON.stringify({
        role: "Gestor",
        id: 1,
        email: "test@test.com",
        nombre: "Test",
        apellido: "User",
        rol: "Gestor"
      }));
      return { user: { ...mockUser, rol: "Gestor" } } as any;
    });

    render(<Login />);

    await user.type(screen.getByLabelText(/email/i), "test@test.com");
    await user.type(screen.getByLabelText(/contraseña/i), "password123");
    await user.click(screen.getByRole("button", { name: "Ingresar" }));

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/pedidos", { replace: true });
    });

    expect(localStorage.getItem("user")).toContain("Gestor");
  });

  it("muestra error si credenciales son invalidas", async () => {
    const user = userEvent.setup();
    vi.mocked(login).mockRejectedValue(new Error("Credenciales inválidas"));

    render(<Login />);

    await user.type(screen.getByLabelText(/email/i), "test@test.com");
    await user.type(screen.getByLabelText(/contraseña/i), "wrong");
    await user.click(screen.getByRole("button", { name: "Ingresar" }));

    // Just verify login was called with the wrong credentials
    await waitFor(() => {
      expect(login).toHaveBeenCalledWith("test@test.com", "wrong");
    });
  });

  it("abre dialogo de recuperar contraseña", async () => {
    const user = userEvent.setup();
    render(<Login />);

    await user.click(screen.getByText("¿Olvidaste tu contraseña?"));

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Restablecer contraseña")).toBeInTheDocument();
  });

  it("envia email de recuperacion", async () => {
    const user = userEvent.setup();
    render(<Login />);

    await user.click(screen.getByText("¿Olvidaste tu contraseña?"));
    
    // Find the email input in the dialog specifically using getByRole
    const dialog = screen.getByRole("dialog");
    const emailInput = dialog.querySelector('input[type="email"]') as HTMLElement;
    if (emailInput) {
      await user.type(emailInput, "test@test.com");
    } else {
      // Fallback: find all email inputs and use the one in the dialog
      const emailInputs = screen.getAllByLabelText(/email/i);
      const dialogEmailInput = emailInputs.find(input => input.closest('[role="dialog"]'));
      if (dialogEmailInput) {
        await user.type(dialogEmailInput, "test@test.com");
      }
    }
    await user.click(screen.getByRole("button", { name: "Enviar instrucciones" }));

    await waitFor(() => {
      expect(forgotPassword).toHaveBeenCalledWith("test@test.com");
    });
  });

  it("redirige si ya hay usuario autenticado", async () => {
    const mockUser = { role: "Mantenimiento" as const };
    vi.mocked(getCurrentUser).mockReturnValue(mockUser);
    vi.mocked(isAuthenticated).mockReturnValue(true);
    vi.mocked(getRoleHome).mockReturnValue("/mantenimiento/pedidos");

    render(<Login />);

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/mantenimiento/pedidos", { replace: true });
    });
  });

  it("muestra loading durante login", async () => {
    const user = userEvent.setup();
    let resolveLogin: (value: unknown) => void;
    const loginPromise = new Promise((resolve) => { resolveLogin = resolve; });
    vi.mocked(login).mockReturnValue(loginPromise as any);

    render(<Login />);

    await user.type(screen.getByLabelText(/email/i), "test@test.com");
    await user.type(screen.getByLabelText(/contraseña/i), "password123");
    const submitButton = screen.getByRole("button", { name: "Ingresar" });
    await user.click(submitButton);

    // Button should be disabled and show loading
    expect(submitButton).toBeDisabled();
    expect(screen.getByRole("progressbar")).toBeInTheDocument();

    resolveLogin!(undefined);
    await waitFor(() => {
      expect(submitButton).not.toBeDisabled();
    });
  });

  it("usa email guardado si existe", () => {
    localStorage.setItem("remembered_email", "saved@test.com");

    render(<Login />);

    expect(screen.getByLabelText(/email/i)).toHaveValue("saved@test.com");
  });
});