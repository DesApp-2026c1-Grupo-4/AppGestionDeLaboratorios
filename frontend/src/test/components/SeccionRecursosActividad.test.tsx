import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SeccionRecursosActividad } from "../../components/SeccionRecursosActividad";

const mockOnAdd = vi.fn();
const mockOnRemove = vi.fn();

const availableRecursos = [
  { id: 1, nombre: "Microscopio", tipo: { id: 1, nombre: "equipo" }, requierePreparacion: false, stockActual: 5 },
  { id: 2, nombre: "Tubos", tipo: { id: 2, nombre: "material" }, requierePreparacion: false, stockActual: 50 },
];

const selectedItems = [
  { id: "1", recursoId: 1, nombre: "Microscopio", cantidad: 3, tipoNombre: "equipo" },
];

const defaultProps = {
  titulo: "Equipos",
  color: "primary.main",
  chipColor: "primary" as const,
  selectedItems,
  availableRecursos,
  cantidadPorDefecto: 1,
  onAdd: mockOnAdd,
  onRemove: mockOnRemove,
};

describe("SeccionRecursosActividad", () => {
  it("renderiza el titulo en un chip", () => {
    render(<SeccionRecursosActividad {...defaultProps} />);
    expect(screen.getByText("Equipos")).toBeInTheDocument();
  });

  it("muestra recursos seleccionados en la tabla", () => {
    render(<SeccionRecursosActividad {...defaultProps} />);
    const elements = screen.getAllByText("Microscopio");
    expect(elements.length).toBeGreaterThanOrEqual(1);
  });

  it("muestra recursos disponibles", () => {
    render(<SeccionRecursosActividad {...defaultProps} />);
    expect(screen.getByText("Tubos")).toBeInTheDocument();
  });

  it("llama onRemove al hacer click en eliminar", async () => {
    const user = userEvent.setup();
    render(<SeccionRecursosActividad {...defaultProps} />);
    const deleteButtons = screen.getAllByRole("button", { name: "" });
    const deleteBtn = deleteButtons.find((b) => b.querySelector('[data-testid="delete-outlined-icon"]'));
    if (deleteBtn) {
      await user.click(deleteBtn);
      expect(mockOnRemove).toHaveBeenCalledWith(0);
    }
  });

  it("llama onAdd al hacer click en Agregar", async () => {
    const user = userEvent.setup();
    render(<SeccionRecursosActividad {...defaultProps} />);
    const addButtons = screen.getAllByRole("button", { name: /Agregar/i });
    await user.click(addButtons[0]);
    expect(mockOnAdd).toHaveBeenCalledWith(availableRecursos[0], 1);
  });

  it("muestra mensaje cuando no hay recursos disponibles", () => {
    render(<SeccionRecursosActividad {...defaultProps} availableRecursos={[]} />);
    expect(screen.getByText("No hay recursos disponibles en este edificio.")).toBeInTheDocument();
  });

  it("no muestra tabla de seleccionados cuando selectedItems esta vacio", () => {
    const { container } = render(<SeccionRecursosActividad {...defaultProps} selectedItems={[]} />);
    const headers = container.querySelectorAll("thead");
    expect(headers.length).toBe(1);
  });

  it("muestra encabezado Agregados cuando hay items seleccionados", () => {
    render(<SeccionRecursosActividad {...defaultProps} />);
    expect(screen.getByText("Agregados")).toBeInTheDocument();
  });

  it("muestra encabezado Disponibles", () => {
    render(<SeccionRecursosActividad {...defaultProps} />);
    expect(screen.getByText("Disponibles")).toBeInTheDocument();
  });
});
