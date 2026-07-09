import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { StockByEdificioDialog } from "../../components/GestionRecursos/StockByEdificioDialog";

const mockOnGuardar = vi.fn().mockResolvedValue(undefined);
const mockOnClose = vi.fn();

vi.mock("@mui/icons-material", () => ({
  AddCircleOutlined: () => null,
  InfoOutlined: () => null,
  RemoveCircleOutlined: () => null,
  ScienceOutlined: () => null,
}));

const recursoMaterial = {
  id: 1,
  nombre: "Alcohol 70%",
  tipo_id: 1,
  tipo_nombre: "material",
  unidad: "litro",
  requiere_preparacion: false,
  es_reutilizable: false,
};

const recursoReactivoConPrep = {
  id: 2,
  nombre: "Solución buffer",
  tipo_id: 2,
  tipo_nombre: "reactivo",
  unidad: "litro",
  requiere_preparacion: true,
  es_reutilizable: false,
};

const stockEntries = [
  { recurso_id: 1, cantidad_actual: 50, edificio: { id: 1, nombre: "Edificio Central" } },
  { recurso_id: 1, cantidad_actual: 30, edificio: { id: 2, nombre: "Edificio Norte" } },
];

const stockDerivado = [
  {
    recurso_id: 2,
    cantidad_actual: 10,
    esDerivado: true,
    edificio: null,
    sustancias: [
      { sustanciaId: 10, nombre: "Agua destilada", cantidadPorUnidad: 2, stockActual: 50 },
      { sustanciaId: 11, nombre: "Ácido sulfúrico", cantidadPorUnidad: 0.5, stockActual: 8 },
    ],
  },
];

const edificios = [
  { id: 1, nombre: "Edificio Central", ubicacion: "Campus Centro" },
  { id: 2, nombre: "Edificio Norte", ubicacion: "Campus Norte" },
];

function renderDialog(props: Partial<Parameters<typeof StockByEdificioDialog>[0]> = {}) {
  return render(
    <StockByEdificioDialog
      open
      recurso={recursoMaterial}
      stockEntries={stockEntries}
      edificios={edificios}
      onGuardar={mockOnGuardar}
      onClose={mockOnClose}
      {...props}
    />
  );
}

describe("StockByEdificioDialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("muestra titulo y nombre del recurso", () => {
    renderDialog();

    expect(screen.getByText("Stock por edificio")).toBeInTheDocument();
    expect(screen.getByText("Alcohol 70%")).toBeInTheDocument();
  });

  it("muestra tabla de stock por edificio en modo normal", () => {
    renderDialog();

    expect(screen.getByText("Edificio Central")).toBeInTheDocument();
    expect(screen.getByText("Edificio Norte")).toBeInTheDocument();
    expect(screen.getByText("50")).toBeInTheDocument();
    expect(screen.getByText("30")).toBeInTheDocument();
  });

  it("muestra readOnly y composicion para reactivo con preparacion", async () => {
    renderDialog({
      recurso: recursoReactivoConPrep,
      stockEntries: stockDerivado as any,
      readOnly: true,
    });

    expect(await screen.findByText(/Este reactivo requiere preparación/)).toBeInTheDocument();
    expect(screen.getByText("Composición por unidad")).toBeInTheDocument();
    expect(screen.getByText("Agua destilada")).toBeInTheDocument();
    expect(screen.getByText("Ácido sulfúrico")).toBeInTheDocument();
    expect(screen.getByText("Stock total")).toBeInTheDocument();
    expect(screen.getByText(/^10/)).toBeInTheDocument();
  });

  it("no muestra controles de sumar/restar en modo readOnly", () => {
    renderDialog({
      recurso: recursoReactivoConPrep,
      stockEntries: stockDerivado as any,
      readOnly: true,
    });

    expect(screen.queryByText("Sumar")).not.toBeInTheDocument();
    expect(screen.queryByText("Restar")).not.toBeInTheDocument();
    expect(screen.queryByText("Aplicar")).not.toBeInTheDocument();
  });

  it("permite seleccionar edificio y sumar stock", async () => {
    const user = userEvent.setup();
    renderDialog();

    await user.click(screen.getByRole("combobox"));
    await user.click(screen.getByRole("option", { name: "Edificio Central" }));

    const amountInput = screen.getAllByRole("spinbutton")[0];
    await user.clear(amountInput);
    await user.type(amountInput, "15");

    await user.click(screen.getByRole("button", { name: "Aplicar" }));

    await waitFor(() => {
      expect(mockOnGuardar).toHaveBeenCalledWith(1, "sumar", 15, undefined, 1);
    });
    expect(mockOnClose).toHaveBeenCalled();
  });

  it("permite restar stock con tipo de salida", async () => {
    const user = userEvent.setup();
    renderDialog();

    await user.click(screen.getByRole("button", { name: /restar/i }));
    await user.click(screen.getByRole("combobox"));
    await user.click(screen.getByRole("option", { name: "Edificio Central" }));

    const amountInput = screen.getAllByRole("spinbutton")[0];
    await user.clear(amountInput);
    await user.type(amountInput, "5");

    await user.click(screen.getByRole("button", { name: "Aplicar" }));

    await waitFor(() => {
      expect(mockOnGuardar).toHaveBeenCalledWith(1, "restar", 5, "desecho", 1);
    });
  });

  it("muestra error de validacion cuando cantidad supera stock disponible", async () => {
    const user = userEvent.setup();
    renderDialog();

    await user.click(screen.getByRole("button", { name: /restar/i }));
    await user.click(screen.getByRole("combobox"));
    await user.click(screen.getByRole("option", { name: "Edificio Central" }));

    const amountInput = screen.getAllByRole("spinbutton")[0];
    await user.clear(amountInput);
    await user.type(amountInput, "999");

    expect(screen.getByText(/No puedes restar/)).toBeInTheDocument();
  });

  it("deshabilita boton Aplicar cuando no hay datos suficientes", () => {
    renderDialog();

    const applyBtn = screen.getByRole("button", { name: "Aplicar" });
    expect(applyBtn).toBeDisabled();
  });

  it("muestra loading durante la operacion", async () => {
    const user = userEvent.setup();
    let resolvePromise: () => void;
    const guardarPromise = new Promise<void>((resolve) => { resolvePromise = resolve; });
    const onGuardarSlow = vi.fn().mockReturnValue(guardarPromise);

    renderDialog({ onGuardar: onGuardarSlow });

    await user.click(screen.getByRole("combobox"));
    await user.click(screen.getByRole("option", { name: "Edificio Central" }));

    const amountInput = screen.getAllByRole("spinbutton")[0];
    await user.clear(amountInput);
    await user.type(amountInput, "10");

    await user.click(screen.getByRole("button", { name: "Aplicar" }));

    expect(screen.getByRole("button", { name: "Aplicar" })).toBeDisabled();

    resolvePromise!();
    await waitFor(() => {
      expect(onGuardarSlow).toHaveBeenCalled();
    });
  });
});
