import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { DescarteDialog } from "../../components/PostClase/DescarteDialog";

vi.mock("@mui/icons-material", () => ({
  AddOutlined: () => null,
  EditOutlined: () => null,
  BusinessOutlined: () => null,
  DeleteSweepOutlined: () => null,
  WarningAmberOutlined: () => null,
  CloseOutlined: () => null,
  DeleteOutlined: () => null,
}));

const edificios = [
  { id: 1, nombre: "Edificio A", cantidad: 10, total: 10 },
  { id: 2, nombre: "Edificio B", cantidad: 5, total: 5 },
];

const existingEntries = [
  { movimientoId: 100, cantidad: 3, edificioId: 1 },
];

const defaultProps = {
  open: true,
  recursoNombre: "Ácido sulfúrico",
  recursoUnidad: "litros",
  tipo: "expirado" as const,
  existente: null,
  existingEntries: [],
  edificioId: undefined as number | undefined,
  edificiosDisponibles: edificios,
  onClose: vi.fn(),
  onConfirmar: vi.fn(),
  onEliminar: vi.fn(),
};

describe("DescarteDialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("muestra título con tipo y nombre del recurso en modo elegir", () => {
    render(<DescarteDialog {...defaultProps} />);
    expect(screen.getByText("Gestionar")).toBeInTheDocument();
    expect(screen.getByText("Ácido sulfúrico")).toBeInTheDocument();
    expect(screen.getByText("Expirado")).toBeInTheDocument();
  });

  it("muestra los tres botones de modo en ToggleButtonGroup", () => {
    render(<DescarteDialog {...defaultProps} />);
    expect(screen.getByRole("button", { name: /Crear/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Editar/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Eliminar/i })).toBeInTheDocument();
  });

  it("deshabilita Editar cuando no hay existingEntries", () => {
    render(<DescarteDialog {...defaultProps} existingEntries={[]} />);
    expect(screen.getByRole("button", { name: /Editar/i })).toBeDisabled();
  });

  it("deshabilita Crear cuando todos los edificios tienen registro", () => {
    const entriesAll = edificios.map((e) => ({ movimientoId: e.id, cantidad: 1, edificioId: e.id }));
    render(<DescarteDialog {...defaultProps} existingEntries={entriesAll} />);
    expect(screen.getByRole("button", { name: /Crear/i })).toBeDisabled();
  });

  it("habilita Editar cuando hay existingEntries", () => {
    render(<DescarteDialog {...defaultProps} existingEntries={existingEntries} />);
    expect(screen.getByRole("button", { name: /Editar/i })).not.toBeDisabled();
  });

  it("llama a onEliminar al hacer clic en un edificio en modo eliminar", async () => {
    const user = userEvent.setup();
    const onEliminar = vi.fn();
    render(
      <DescarteDialog
        {...defaultProps}
        existingEntries={existingEntries}
        onEliminar={onEliminar}
      />
    );
    await user.click(screen.getByRole("button", { name: /Eliminar/i }));
    await user.click(screen.getByText("Edificio A"));
    expect(onEliminar).toHaveBeenCalledWith(100);
  });

  it("navega al paso form al hacer clic en un edificio en modo crear", async () => {
    const user = userEvent.setup();
    render(<DescarteDialog {...defaultProps} />);
    await user.click(screen.getByRole("button", { name: /Crear/i }));
    await user.click(screen.getByText("Edificio A"));
    expect(screen.getByText(/Crear/)).toBeInTheDocument();
    expect(screen.getByText(/Máx\. disponible/)).toBeInTheDocument();
  });

  it("muestra campo de cantidad en paso form", async () => {
    const user = userEvent.setup();
    render(<DescarteDialog {...defaultProps} />);
    await user.click(screen.getByRole("button", { name: /Crear/i }));
    await user.click(screen.getByText("Edificio A"));
    expect(screen.getByLabelText(/Cantidad/i)).toBeInTheDocument();
  });

  it("llama a onConfirmar con cantidad y edificioId al confirmar en modo crear", async () => {
    const user = userEvent.setup();
    const onConfirmar = vi.fn();
    render(
      <DescarteDialog
        {...defaultProps}
        onConfirmar={onConfirmar}
      />
    );
    await user.click(screen.getByRole("button", { name: /Crear/i }));
    await user.click(screen.getByText("Edificio A"));
    const input = screen.getByLabelText(/Cantidad/i);
    await user.clear(input);
    await user.type(input, "5");
    await user.click(screen.getByRole("button", { name: /Registrar/i }));
    expect(onConfirmar).toHaveBeenCalledWith(5, 1);
  });

  it("llama a onClose al hacer clic en el botón Volver del paso form", async () => {
    const user = userEvent.setup();
    render(<DescarteDialog {...defaultProps} />);
    await user.click(screen.getByRole("button", { name: /Crear/i }));
    await user.click(screen.getByText("Edificio A"));
    await user.click(screen.getByText(/Volver/i));
    expect(screen.getByText("Gestionar")).toBeInTheDocument();
  });

  it("deshabilita Registrar cuando cantidad es 0", async () => {
    const user = userEvent.setup();
    render(<DescarteDialog {...defaultProps} />);
    await user.click(screen.getByRole("button", { name: /Crear/i }));
    await user.click(screen.getByText("Edificio A"));
    const input = screen.getByLabelText(/Cantidad/i);
    await user.clear(input);
    await user.type(input, "0");
    expect(screen.getByRole("button", { name: /Registrar/i })).toBeDisabled();
  });

  it("deshabilita Registrar cuando cantidad supera el máximo del edificio", async () => {
    const user = userEvent.setup();
    render(<DescarteDialog {...defaultProps} />);
    await user.click(screen.getByRole("button", { name: /Crear/i }));
    await user.click(screen.getByText("Edificio A"));
    const input = screen.getByLabelText(/Cantidad/i);
    await user.clear(input);
    await user.type(input, "999");
    expect(screen.getByRole("button", { name: /Registrar/i })).toBeDisabled();
  });

  it("llama a onConfirmar con cantidad y edificioId al editar un registro existente", async () => {
    const user = userEvent.setup();
    const onConfirmar = vi.fn();
    render(
      <DescarteDialog
        {...defaultProps}
        existingEntries={existingEntries}
        onConfirmar={onConfirmar}
      />
    );
    await user.click(screen.getByRole("button", { name: /Editar/i }));
    await user.click(screen.getByText("Edificio A"));
    const input = screen.getByLabelText(/Cantidad/i);
    await user.clear(input);
    await user.type(input, "7");
    await user.click(screen.getByRole("button", { name: /Guardar cambios/i }));
    expect(onConfirmar).toHaveBeenCalledWith(7, 1);
  });
});
