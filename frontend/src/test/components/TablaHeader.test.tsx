import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TablaHeader } from "../../components/TablaHeader";

const defaultProps = {
  busqueda: "",
  onBusquedaChange: vi.fn(),
  hayFiltrosActivos: false,
  haySortActivo: false,
  mostrarFiltrar: true,
  mostrarOrdenar: true,
  mostrarCrear: true,
  onLimpiarTodo: vi.fn(),
};

describe("TablaHeader", () => {
  it("renderiza campo de busqueda por defecto", () => {
    render(<TablaHeader {...defaultProps} />);
    expect(screen.getByPlaceholderText("Buscar...")).toBeInTheDocument();
  });

  it("renderiza placeholder personalizado", () => {
    render(<TablaHeader {...defaultProps} placeholder="Buscar items..." />);
    expect(screen.getByPlaceholderText("Buscar items...")).toBeInTheDocument();
  });

  it("oculta campo de busqueda cuando mostrarBusqueda es false", () => {
    render(<TablaHeader {...defaultProps} mostrarBusqueda={false} />);
    expect(screen.queryByPlaceholderText("Buscar...")).not.toBeInTheDocument();
  });

  it("llama onBusquedaChange al escribir", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<TablaHeader {...defaultProps} onBusquedaChange={onChange} />);
    const input = screen.getByPlaceholderText("Buscar...");
    await user.type(input, "test");
    expect(onChange).toHaveBeenCalled();
  });

  it("muestra boton Filtrar con contador cuando hay filtros activos", () => {
    render(<TablaHeader {...defaultProps} hayFiltrosActivos={true} cantidadFiltros={3} />);
    const btn = screen.getByRole("button", { name: /Filtrar/ });
    expect(btn.textContent).toContain("(3)");
  });

  it("muestra boton Filtrar sin contador cuando no hay filtros activos", () => {
    render(<TablaHeader {...defaultProps} hayFiltrosActivos={false} />);
    const btn = screen.getByRole("button", { name: /Filtrar/ });
    expect(btn.textContent).not.toContain("(");
  });

  it("oculta boton Filtrar cuando mostrarFiltrar es false", () => {
    render(<TablaHeader {...defaultProps} mostrarFiltrar={false} />);
    expect(screen.queryByRole("button", { name: /Filtrar/ })).not.toBeInTheDocument();
  });

  it("oculta boton Ordenar cuando mostrarOrdenar es false", () => {
    render(<TablaHeader {...defaultProps} mostrarOrdenar={false} />);
    expect(screen.queryByRole("button", { name: /Ordenar/ })).not.toBeInTheDocument();
  });

  it("oculta boton Crear cuando mostrarCrear es false", () => {
    render(<TablaHeader {...defaultProps} mostrarCrear={false} />);
    expect(screen.queryByRole("button", { name: "Nuevo" })).not.toBeInTheDocument();
  });

  it("muestra label personalizado en boton Crear", () => {
    render(<TablaHeader {...defaultProps} crearLabel="Agregar" />);
    expect(screen.getByRole("button", { name: "Agregar" })).toBeInTheDocument();
  });

  it("llama onCreateClick al hacer click en Nuevo", async () => {
    const onCreate = vi.fn();
    const user = userEvent.setup();
    render(<TablaHeader {...defaultProps} onCreateClick={onCreate} />);
    await user.click(screen.getByRole("button", { name: "Nuevo" }));
    expect(onCreate).toHaveBeenCalledOnce();
  });

  it("llama onAbrirFiltros al hacer click en Filtrar", async () => {
    const onAbrir = vi.fn();
    const user = userEvent.setup();
    render(<TablaHeader {...defaultProps} onAbrirFiltros={onAbrir} />);
    await user.click(screen.getByRole("button", { name: /Filtrar/ }));
    expect(onAbrir).toHaveBeenCalledOnce();
  });

  it("llama onAbrirSort al hacer click en Ordenar", async () => {
    const onAbrir = vi.fn();
    const user = userEvent.setup();
    render(<TablaHeader {...defaultProps} onAbrirSort={onAbrir} />);
    await user.click(screen.getByRole("button", { name: /Ordenar/ }));
    expect(onAbrir).toHaveBeenCalledOnce();
  });

  it("muestra chips de filtros cuando hay filtros activos", () => {
    const chips = [
      { label: "Estado: Pendiente", onDelete: vi.fn() },
      { label: "Fecha: 01-06-2026", onDelete: vi.fn() },
    ];
    render(<TablaHeader {...defaultProps} filtrosChips={chips} />);
    expect(screen.getByText("Estado: Pendiente")).toBeInTheDocument();
    expect(screen.getByText("Fecha: 01-06-2026")).toBeInTheDocument();
  });

  it("muestra chip de sort cuando hay sort activo", () => {
    const sortChip = { label: "Orden: Fecha ↑", onDelete: vi.fn() };
    render(<TablaHeader {...defaultProps} haySortActivo={true} sortChip={sortChip} />);
    expect(screen.getByText("Orden: Fecha ↑")).toBeInTheDocument();
  });

  it("no muestra chips de filtro ni sort cuando no hay", () => {
    render(<TablaHeader {...defaultProps} />);
    expect(screen.queryByText("Limpiar todo")).not.toBeInTheDocument();
  });

  it("muestra boton Limpiar todo cuando hay chips", () => {
    const chips = [{ label: "Filtro", onDelete: vi.fn() }];
    render(<TablaHeader {...defaultProps} filtrosChips={chips} />);
    expect(screen.getByText("Limpiar todo")).toBeInTheDocument();
  });

  it("llama onLimpiarTodo al hacer click en Limpiar todo", async () => {
    const onLimpiar = vi.fn();
    const chips = [{ label: "Filtro", onDelete: vi.fn() }];
    const user = userEvent.setup();
    render(<TablaHeader {...defaultProps} filtrosChips={chips} onLimpiarTodo={onLimpiar} />);
    await user.click(screen.getByText("Limpiar todo"));
    expect(onLimpiar).toHaveBeenCalledOnce();
  });
});
