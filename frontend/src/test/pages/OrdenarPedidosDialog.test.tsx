import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { OrdenarPedidosDialog } from "../../components/OrdenarPedidosDialog";

vi.mock("@mui/icons-material", () => ({
  Sort: () => null,
}));

const defaultProps = {
  open: true,
  onClose: vi.fn(),
  onApply: vi.fn(),
};

function renderDialog(props: Partial<Parameters<typeof OrdenarPedidosDialog>[0]> = {}) {
  return render(<OrdenarPedidosDialog {...defaultProps} {...props} />);
}

describe("OrdenarPedidosDialog", () => {
  it("no renderiza nada cuando open es false", () => {
    const { container } = renderDialog({ open: false });
    expect(container.textContent).toBe("");
  });

  it("muestra el titulo y las opciones", () => {
    renderDialog();

    expect(screen.getByText("Ordenar pedidos")).toBeInTheDocument();
    expect(screen.getByText("Docente")).toBeInTheDocument();
    expect(screen.getByText("Fecha")).toBeInTheDocument();
    expect(screen.getByText("Laboratorio")).toBeInTheDocument();
    expect(screen.getByText("Ascendente (A-Z / más antiguo)")).toBeInTheDocument();
    expect(screen.getByText("Descendente (Z-A / más reciente)")).toBeInTheDocument();
  });

  it("selecciona Fecha y Descendente por defecto", () => {
    renderDialog();

    const creacionRadio = screen.getByRole("radio", { name: "Creación" });
    const descRadio = screen.getByRole("radio", { name: "Descendente (Z-A / más reciente)" });

    expect(creacionRadio).toBeChecked();
    expect(descRadio).toBeChecked();
  });

  it("permite cambiar campo de ordenamiento", async () => {
    const user = userEvent.setup();
    renderDialog();

    await user.click(screen.getByRole("radio", { name: "Docente" }));
    expect(screen.getByRole("radio", { name: "Docente" })).toBeChecked();

    await user.click(screen.getByRole("radio", { name: "Laboratorio" }));
    expect(screen.getByRole("radio", { name: "Laboratorio" })).toBeChecked();
  });

  it("permite cambiar direccion", async () => {
    const user = userEvent.setup();
    renderDialog();

    await user.click(screen.getByRole("radio", { name: "Ascendente (A-Z / más antiguo)" }));
    expect(screen.getByRole("radio", { name: "Ascendente (A-Z / más antiguo)" })).toBeChecked();
  });

  it("llama onApply con los valores seleccionados al hacer clic en Ordenar", async () => {
    const user = userEvent.setup();
    const onApply = vi.fn();
    renderDialog({ onApply });

    await user.click(screen.getByRole("radio", { name: "Docente" }));
    await user.click(screen.getByRole("radio", { name: "Ascendente (A-Z / más antiguo)" }));
    await user.click(screen.getByRole("button", { name: "Ordenar" }));

    expect(onApply).toHaveBeenCalledWith({ field: "docente", direction: "asc" });
  });

  it("llama onApply con valores iniciales custom", async () => {
    const user = userEvent.setup();
    const onApply = vi.fn();
    renderDialog({ onApply, initialField: "laboratorio", initialDirection: "asc" });

    await user.click(screen.getByRole("button", { name: "Ordenar" }));

    expect(onApply).toHaveBeenCalledWith({ field: "laboratorio", direction: "asc" });
  });

  it("cierra al hacer clic en Cancelar", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    renderDialog({ onClose });

    await user.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onClose).toHaveBeenCalled();
  });

  it("resetea al hacer clic en Limpiar y llama onClear", async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();
    const onApply = vi.fn();
    renderDialog({ onClear, onApply });

    await user.click(screen.getByRole("radio", { name: "Docente" }));
    await user.click(screen.getByRole("radio", { name: "Ascendente (A-Z / más antiguo)" }));
    await user.click(screen.getByRole("button", { name: "Limpiar" }));

    expect(onClear).toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Ordenar" }));
    expect(onApply).toHaveBeenCalledWith({ field: "creadoEn", direction: "desc" });
  });

  it("funciona sin onClear (opcional)", async () => {
    const user = userEvent.setup();
    renderDialog();

    await user.click(screen.getByRole("button", { name: "Limpiar" }));
    expect(screen.getByRole("radio", { name: "Creación" })).toBeChecked();
  });
});
