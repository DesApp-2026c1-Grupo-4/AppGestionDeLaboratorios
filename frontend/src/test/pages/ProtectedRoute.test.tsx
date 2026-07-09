import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProtectedRoute } from "../../components/ProtectedRoute";
import { isAuthenticated, getCurrentUser } from "../../utils/auth";

vi.mock("../../utils/auth", () => ({
  getCurrentUser: vi.fn(),
  isAuthenticated: vi.fn(() => true),
}));

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return {
    ...actual,
    Navigate: ({ to }: { to: string }) => <div data-testid="redirect">{to}</div>,
  };
});

describe("ProtectedRoute", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(isAuthenticated).mockReturnValue(true);
  });

  it("redirige a login si no hay usuario", () => {
    vi.mocked(getCurrentUser).mockReturnValue(null);
    vi.mocked(isAuthenticated).mockReturnValue(false);

    render(
      <ProtectedRoute>
        <div>contenido privado</div>
      </ProtectedRoute>
    );

    expect(screen.getByTestId("redirect")).toHaveTextContent("/login");
  });

  it("redirige a inicio si el rol no esta permitido", () => {
    vi.mocked(getCurrentUser).mockReturnValue({ role: "Docente" } as any);

    render(
      <ProtectedRoute allowedRoles="Gestor">
        <div>contenido privado</div>
      </ProtectedRoute>
    );

    expect(screen.getByTestId("redirect")).toHaveTextContent("/");
  });

  it("renderiza contenido si el rol esta permitido", () => {
    vi.mocked(getCurrentUser).mockReturnValue({ role: "Gestor" } as any);

    render(
      <ProtectedRoute allowedRoles={["Gestor", "Mantenimiento"]}>
        <div>contenido privado</div>
      </ProtectedRoute>
    );

    expect(screen.getByText("contenido privado")).toBeInTheDocument();
  });
});
