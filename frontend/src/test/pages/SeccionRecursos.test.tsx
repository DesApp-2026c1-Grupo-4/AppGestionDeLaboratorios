import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SeccionRecursos } from "../../components/SeccionRecursos";

vi.mock("@mui/icons-material", () => ({
  ScienceOutlined: () => null,
}));

const itemsMock = [
  { id: "10", nombre: "Microscopio", cantidad: 2 },
  { id: "11", nombre: "Balanza", cantidad: 1 },
];

const iconMock = <span data-testid="icon" />;

describe("SeccionRecursos", () => {
  it("muestra el título y el contador de items", () => {
    render(
      <SeccionRecursos
        titulo="Equipos"
        icon={iconMock}
        color="#1976d2"
        bgColor="#e3f2fd"
        chipColor="primary"
        items={itemsMock}
      />
    );
    expect(screen.getByText("Equipos")).toBeInTheDocument();
    expect(screen.getAllByText("2").length).toBeGreaterThan(0);
  });

  it("muestra 'Sin ítems' cuando items está vacío", () => {
    render(
      <SeccionRecursos
        titulo="Equipos"
        icon={iconMock}
        color="#1976d2"
        bgColor="#e3f2fd"
        chipColor="primary"
        items={[]}
      />
    );
    expect(screen.getByText("Sin ítems en esta categoría")).toBeInTheDocument();
  });

  it("renderiza cada item con nombre y cantidad", () => {
    render(
      <SeccionRecursos
        titulo="Equipos"
        icon={iconMock}
        color="#1976d2"
        bgColor="#e3f2fd"
        chipColor="primary"
        items={itemsMock}
      />
    );
    expect(screen.getByText("Microscopio")).toBeInTheDocument();
    expect(screen.getByText("Balanza")).toBeInTheDocument();
    expect(screen.getByText("ID: 10")).toBeInTheDocument();
    expect(screen.getByText("ID: 11")).toBeInTheDocument();
  });
});
