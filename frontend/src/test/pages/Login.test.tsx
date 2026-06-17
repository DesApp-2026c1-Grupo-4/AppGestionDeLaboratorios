import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Login } from "../../pages/Login";
import { apiDocentes, apiPersonalMantenimiento } from "../../services/api";
import { getCurrentUser } from "../../utils/auth";

const mockNavigate = vi.fn();

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock("../../services/api", () => ({
  apiDocentes: {
    getAll: vi.fn(),
  },
  apiPersonalMantenimiento: {
    getAll: vi.fn(),
  },
}));

vi.mock("../../utils/auth", () => ({
  getCurrentUser: vi.fn(() => null),
}));

describe("Login page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    mockNavigate.mockReset();
    vi.mocked(apiDocentes.getAll).mockResolvedValue([
      { id: 1, nombre: "Docente A" },
      { id: 2, nombre: "Docente B" },
    ]);
    vi.mocked(apiPersonalMantenimiento.getAll).mockResolvedValue([
      { id: 1, nombre: "Juan" },
      { id: 2, nombre: "María" },
    ]);
    vi.mocked(getCurrentUser).mockReturnValue(null);
  });

  it("muestra error si intenta iniciar como docente sin seleccionarlo", async () => {
    const user = userEvent.setup();

    render(<Login />);

    await user.click(screen.getByRole("button", { name: "Iniciar como Docente" }));

    expect(await screen.findByText("Debe seleccionar un docente para iniciar sesión.")).toBeInTheDocument();
  });

  it("permite login como gestor", async () => {
    const user = userEvent.setup();

    render(<Login />);

    await user.click(screen.getByText("Gestor"));
    await user.click(screen.getByRole("button", { name: "Iniciar como Gestor" }));

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/gestor");
    });

    expect(localStorage.getItem("user")).toContain("Gestor");
  });

  it("limpia error al cambiar de rol", async () => {
    const user = userEvent.setup();

    render(<Login />);

    await user.click(screen.getByRole("button", { name: "Iniciar como Docente" }));
    expect(await screen.findByText("Debe seleccionar un docente para iniciar sesión.")).toBeInTheDocument();

    await user.click(screen.getByText("Gestor"));

    expect(screen.queryByText("Debe seleccionar un docente para iniciar sesión.")).not.toBeInTheDocument();
  });

  it("permite login como mantenimiento", async () => {
    const user = userEvent.setup();

    render(<Login />);

    await user.click(screen.getByText("Mantenimiento"));
    // select a maintenance profile before starting session
    await user.click(screen.getByLabelText("Personal de mantenimiento"));
    await user.click(screen.getByRole("option", { name: "Juan" }));
    await user.click(screen.getByRole("button", { name: "Iniciar como Mantenimiento" }));

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/mantenimiento");
    });

    expect(localStorage.getItem("user")).toContain("Mantenimiento");
  });

  it("permite login como docente seleccionado", async () => {
    const user = userEvent.setup();

    render(<Login />);

    await user.click(screen.getByLabelText("Docente"));
    await user.click(screen.getByRole("option", { name: "Docente A" }));
    await user.click(screen.getByRole("button", { name: "Iniciar como Docente" }));

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/docente");
    });

    expect(localStorage.getItem("user")).toContain("Docente");
    expect(localStorage.getItem("user")).toContain("Docente A");
  });

  it("redirige si ya hay usuario logueado", async () => {
    vi.mocked(getCurrentUser).mockReturnValue({ role: "Mantenimiento" } as any);

    render(<Login />);

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/mantenimiento", { replace: true });
    });
  });
});
