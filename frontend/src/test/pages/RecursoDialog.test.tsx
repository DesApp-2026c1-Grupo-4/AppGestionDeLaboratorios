import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { RecursoDialog } from "../../components/GestionRecursos/RecursoDialog";

const mockMostrarSnackbar = vi.fn();
const mockOnGuardar = vi.fn();
const mockOnClose = vi.fn();

vi.mock("@mui/icons-material", () => ({
  DeleteOutlined: () => <span data-testid="DeleteIcon" />,
}));

vi.mock("../../hooks/useSnackbar", () => ({
  useSnackbar: () => ({ mostrarSnackbar: mockMostrarSnackbar }),
}));

vi.mock("../../services/api", () => ({
  apiReactivosSustancias: {
    getByReactivo: vi.fn().mockResolvedValue([]),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
}));

const sustanciasBasicas = [
  { id: 10, nombre: "Agua destilada" },
  { id: 11, nombre: "Ácido sulfúrico" },
  { id: 12, nombre: "Etanol" },
];

function renderDialog(props: Partial<Parameters<typeof RecursoDialog>[0]> = {}) {
  return render(
    <RecursoDialog
      open
      tipoId="reactivo"
      recurso={null}
      onClose={mockOnClose}
      onGuardar={mockOnGuardar}
      sustanciasBasicas={sustanciasBasicas}
      {...props}
    />
  );
}

describe("RecursoDialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("muestra formulario basico para crear reactivo", () => {
    renderDialog();

    expect(screen.getByText("Nuevo Reactivo")).toBeInTheDocument();
    expect(screen.getByLabelText("Nombre")).toBeInTheDocument();
    expect(screen.getByLabelText("Unidad de medida")).toBeInTheDocument();
    expect(screen.getByText("Requiere preparación previa")).toBeInTheDocument();
    expect(screen.queryByText("Es reutilizable")).not.toBeInTheDocument();
  });

  it("no muestra switch de preparacion ni reutilizable para sustancias basicas", () => {
    renderDialog({ tipoId: "sustancia_basica" });

    expect(screen.queryByText("Requiere preparación previa")).not.toBeInTheDocument();
    expect(screen.queryByText("Es reutilizable")).not.toBeInTheDocument();
  });

  it("muestra seccion de sustancias al activar requiere preparacion", async () => {
    const user = userEvent.setup();
    renderDialog();

    await user.click(screen.getByText("Requiere preparación previa"));

    expect(screen.getByText("Sustancias básicas requeridas")).toBeInTheDocument();
    expect(screen.getByText("* Al menos una sustancia básica es requerida.")).toBeInTheDocument();
  });

  it("permite agregar una sustancia basica a la lista", async () => {
    const user = userEvent.setup();
    renderDialog();

    await user.click(screen.getByText("Requiere preparación previa"));

    const autocomplete = screen.getByLabelText("Sustancia básica");
    await user.click(autocomplete);
    await user.keyboard("Agua");
    await user.click(screen.getByText("Agua destilada"));

    const cantidadInput = screen.getByLabelText("Cantidad");
    await user.clear(cantidadInput);
    await user.type(cantidadInput, "2.5");

    await user.click(screen.getByRole("button", { name: "Agregar" }));

    expect(screen.getByText("Agua destilada")).toBeInTheDocument();
    expect(screen.queryByText("* Al menos una sustancia básica es requerida.")).not.toBeInTheDocument();
  });

  it("permite eliminar una sustancia de la lista", async () => {
    const user = userEvent.setup();
    renderDialog();

    await user.click(screen.getByText("Requiere preparación previa"));

    const autocomplete = screen.getByLabelText("Sustancia básica");
    await user.click(autocomplete);
    await user.keyboard("Agua");
    await user.click(screen.getByText("Agua destilada"));
    await user.type(screen.getByLabelText("Cantidad"), "1");
    await user.click(screen.getByRole("button", { name: "Agregar" }));

    await user.click(screen.getByTestId("DeleteIcon"));

    expect(screen.queryByText("* Al menos una sustancia básica es requerida.")).toBeInTheDocument();
  });

  it("no permite guardar sin sustancias cuando requiere preparacion", async () => {
    const user = userEvent.setup();
    renderDialog();

    await user.click(screen.getByText("Requiere preparación previa"));
    await user.type(screen.getByLabelText("Nombre"), "Reactivo X");
    await user.type(screen.getByLabelText("Unidad de medida"), "ml");

    await user.click(screen.getByRole("button", { name: "Crear" }));

    expect(mockOnGuardar).not.toHaveBeenCalled();
    expect(mockMostrarSnackbar).toHaveBeenCalledWith(
      "Debe agregar al menos una sustancia básica para un reactivo con preparación.",
      "error"
    );
  });

  it("llama onGuardar con sustancias al crear reactivo con preparacion", async () => {
    const user = userEvent.setup();
    mockOnGuardar.mockResolvedValue(10);
    renderDialog();

    await user.type(screen.getByLabelText("Nombre"), "Reactivo X");
    await user.type(screen.getByLabelText("Unidad de medida"), "ml");
    await user.click(screen.getByText("Requiere preparación previa"));

    const autocomplete = screen.getByLabelText("Sustancia básica");
    await user.click(autocomplete);
    await user.keyboard("Agua");
    await user.click(screen.getByText("Agua destilada"));
    await user.type(screen.getByLabelText("Cantidad"), "2.5");
    await user.click(screen.getByRole("button", { name: "Agregar" }));

    await user.click(screen.getByRole("button", { name: "Crear" }));

    await waitFor(() => {
      expect(mockOnGuardar).toHaveBeenCalledWith(
        expect.objectContaining({ nombre: "Reactivo X", requiere_preparacion: true }),
        undefined,
        expect.arrayContaining([expect.objectContaining({ sustanciaId: 10, cantidad: 2.5 })])
      );
    });
    expect(mockOnClose).toHaveBeenCalled();
  });

  it("deshabilita switch de preparacion cuando hasStock es true", () => {
    renderDialog({ hasStock: true });

    const switchPrep = screen.getByText(/no editable, tiene stock asociado/i).previousElementSibling?.querySelector("input");
    expect(switchPrep).toBeDisabled();
  });

  it("muestra tabs al editar un reactivo con preparacion", () => {
    const recursoEdit = {
      id: 5,
      nombre: "Solución buffer",
      tipo_id: 2,
      tipo_nombre: "reactivo",
      unidad: "litro",
      requiere_preparacion: true,
      es_reutilizable: false,
    };

    renderDialog({ recurso: recursoEdit as any });

    expect(screen.getByText("Editar Reactivo")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Editar" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Sustancias básicas" })).toBeInTheDocument();
  });
});
