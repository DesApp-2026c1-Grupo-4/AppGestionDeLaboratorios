import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { SortDialog, type SortOption } from "../../components/SortDialog";

const options: SortOption[] = [
  { field: "nombre", label: "Nombre" },
  { field: "fecha", label: "Fecha" },
  { field: "estado", label: "Estado" },
];

const onChange = vi.fn();
const onClear = vi.fn();
const onClose = vi.fn();

describe("SortDialog", () => {
  beforeEach(() => vi.clearAllMocks());

  it("no renderiza cuando open es false", () => {
    const { container } = render(
      <SortDialog
        open={false}
        onClose={onClose}
        titulo="Ordenar"
        icono={<span>icon</span>}
        options={options}
        value="nombre"
        direction="asc"
        onChange={onChange}
        onClear={onClear}
      />
    );
    expect(container.textContent).toBe("");
  });

  it("muestra titulo y opciones", () => {
    render(
      <SortDialog
        open={true}
        onClose={onClose}
        titulo="Ordenar items"
        icono={<span data-testid="sort-icon">icon</span>}
        options={options}
        value="nombre"
        direction="asc"
        onChange={onChange}
        onClear={onClear}
      />
    );
    expect(screen.getByText("Ordenar items")).toBeInTheDocument();
    expect(screen.getByText("Nombre")).toBeInTheDocument();
    expect(screen.getByText("Fecha")).toBeInTheDocument();
    expect(screen.getByText("Estado")).toBeInTheDocument();
  });

  it("muestra indicador de direccion en la opcion seleccionada", () => {
    render(
      <SortDialog
        open={true}
        onClose={onClose}
        titulo="Ordenar"
        icono={<span>icon</span>}
        options={options}
        value="nombre"
        direction="asc"
        onChange={onChange}
        onClear={onClear}
      />
    );
    expect(screen.getByText("↑")).toBeInTheDocument();
  });

  it("cambia a descendente al hacer click en opcion seleccionada", async () => {
    const user = userEvent.setup();
    render(
      <SortDialog
        open={true}
        onClose={onClose}
        titulo="Ordenar"
        icono={<span>icon</span>}
        options={options}
        value="nombre"
        direction="asc"
        onChange={onChange}
        onClear={onClear}
      />
    );
    await user.click(screen.getByText("Nombre"));
    expect(onChange).toHaveBeenCalledWith("nombre", "desc");
  });

  it("selecciona nueva opcion con direccion asc", async () => {
    const user = userEvent.setup();
    render(
      <SortDialog
        open={true}
        onClose={onClose}
        titulo="Ordenar"
        icono={<span>icon</span>}
        options={options}
        value="nombre"
        direction="asc"
        onChange={onChange}
        onClear={onClear}
      />
    );
    await user.click(screen.getByText("Fecha"));
    expect(onChange).toHaveBeenCalledWith("fecha", "asc");
  });

  it("llama onClear al hacer click en Limpiar todo", async () => {
    const user = userEvent.setup();
    render(
      <SortDialog
        open={true}
        onClose={onClose}
        titulo="Ordenar"
        icono={<span>icon</span>}
        options={options}
        value="nombre"
        direction="asc"
        onChange={onChange}
        onClear={onClear}
      />
    );
    await user.click(screen.getByRole("button", { name: /Limpiar todo/ }));
    expect(onClear).toHaveBeenCalled();
  });

  it("cierra al hacer click en Cerrar", async () => {
    const user = userEvent.setup();
    render(
      <SortDialog
        open={true}
        onClose={onClose}
        titulo="Ordenar"
        icono={<span>icon</span>}
        options={options}
        value="nombre"
        direction="asc"
        onChange={onChange}
        onClear={onClear}
      />
    );
    const buttons = screen.getAllByRole("button", { name: /Cerrar/i });
    await user.click(buttons[buttons.length - 1]);
    expect(onClose).toHaveBeenCalled();
  });

  it("cierra al hacer click en icono de cerrar", async () => {
    const user = userEvent.setup();
    render(
      <SortDialog
        open={true}
        onClose={onClose}
        titulo="Ordenar"
        icono={<span>icon</span>}
        options={options}
        value="nombre"
        direction="asc"
        onChange={onChange}
        onClear={onClear}
      />
    );
    await user.click(screen.getByLabelText("Cerrar"));
    expect(onClose).toHaveBeenCalled();
  });
});
