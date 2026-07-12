import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { OrdenarPedidosDialog } from "../../components/OrdenarPedidosDialog";

vi.mock("@mui/icons-material", () => ({
  SortOutlined: () => null,
  CloseOutlined: () => null,
  __esModule: true,
}));

const defaultProps = {
  open: true,
  onClose: vi.fn(),
  field: "creadoEn" as const,
  direction: "desc" as const,
  onChange: vi.fn(),
  onClear: vi.fn(),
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
    expect(screen.getByText("Creación")).toBeInTheDocument();
  });

  it("muestra la opcion seleccionada con la direccion", () => {
    renderDialog({ field: "creadoEn", direction: "desc" });

    expect(screen.getByText("↓")).toBeInTheDocument();
  });

  it("cambia campo y resetea direccion al hacer click en una opcion diferente", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderDialog({ onChange, field: "creadoEn", direction: "desc" });

    await user.click(screen.getByText("Docente"));

    expect(onChange).toHaveBeenCalledWith("docente", "asc");
  });

  it("togglea direccion al hacer click en la opcion seleccionada", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderDialog({ onChange, field: "creadoEn", direction: "desc" });

    await user.click(screen.getByText("Creación"));

    expect(onChange).toHaveBeenCalledWith("creadoEn", "asc");
  });

  it("llama onClear al hacer click en Limpiar todo", async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();
    renderDialog({ onClear });

    await user.click(screen.getByRole("button", { name: "Limpiar todo" }));
    expect(onClear).toHaveBeenCalled();
  });

  it("cierra al hacer click en Cerrar", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    renderDialog({ onClose });

    // There are two "Cerrar" buttons: the dialog close icon button (aria-label) 
    // and the action button with text "Cerrar". We want the action button.
    const cerrarButtons = screen.getAllByRole("button", { name: "Cerrar" });
    // The last one is the action button in dialog actions
    await user.click(cerrarButtons[cerrarButtons.length - 1]);
    expect(onClose).toHaveBeenCalled();
  });
});
