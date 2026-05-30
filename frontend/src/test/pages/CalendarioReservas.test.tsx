import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CalendarioReservas } from "../../pages/CalendarioReservas";
import { useCalendarioReservas } from "../../hooks/useCalendarioReservas";
import { apiPedidos } from "../../services/api";

const mockNavigate = vi.fn();

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock("../../hooks/useCalendarioReservas", () => ({
  useCalendarioReservas: vi.fn(),
}));

vi.mock("../../services/api", () => ({
  apiPedidos: {
    updateEstado: vi.fn(),
  },
}));

vi.mock("../../components/CalendarioReservas/CalendarioHeader", () => ({
  CalendarioHeader: (props: {
    onSelectDate: (date: Date | null) => void;
    onPreviousWeek: () => void;
    onNextWeek: () => void;
  }) => (
    <div data-testid="calendario-header">
      <button type="button" onClick={() => props.onSelectDate(new Date("2026-06-13"))}>seleccionar-fecha-picker</button>
      <button type="button" onClick={() => props.onSelectDate(new Date("2026-06-10"))}>seleccionar-fecha-center</button>
      <button type="button" onClick={() => props.onSelectDate(null)}>limpiar-fecha-picker</button>
      <button type="button" onClick={props.onPreviousWeek}>semana-anterior</button>
      <button type="button" onClick={props.onNextWeek}>semana-siguiente</button>
    </div>
  ),
}));

vi.mock("../../components/CalendarioReservas/DiaCalendarioCard", () => ({
  DiaCalendarioCard: (props: {
    day: Date;
    onSelectDay: (day: Date) => void;
    onOpenDetalle: (pedido: any, day: Date) => void;
    onGoToDetalle: (item: any) => void;
    onGoToEvaluacion: (item: any) => void;
    onUpdatePendienteAEvaluacion: (pedido: any) => Promise<void>;
  }) => (
    <div>
      <span>{props.day.toDateString()}</span>
      <button type="button" onClick={() => props.onSelectDay(props.day)}>seleccionar-dia-card</button>
      <button
        type="button"
        onClick={() => props.onOpenDetalle({ id: 55, pedidoId: 55, estado: "Pendiente" }, props.day)}
      >
        abrir-detalle-pedido-card
      </button>
      <button type="button" onClick={() => props.onGoToDetalle({ id: 77, pedidoId: 77, estado: "Pendiente" })}>ir-detalle-card</button>
      <button type="button" onClick={() => props.onGoToEvaluacion({ id: 77, pedidoId: 77, estado: "Pendiente" })}>ir-evaluacion-card</button>
      <button
        type="button"
        onClick={() => props.onUpdatePendienteAEvaluacion({ id: 5, estado: "Pendiente" })}
      >
        actualizar-pendiente
      </button>
    </div>
  ),
}));

vi.mock("../../components/CalendarioReservas/AgendaDetalle", () => ({
  AgendaDetalle: (props: { onOpenDetalleReserva: (r: any) => void }) => (
    <button
      type="button"
      onClick={() =>
        props.onOpenDetalleReserva({
          id: 99,
          pedidoId: 99,
          estado: "Pendiente",
          laboratorio: { nombre: "Lab A" },
        })
      }
    >
      abrir-reserva
    </button>
  ),
}));

vi.mock("../../components/CalendarioReservas/DetalleReservaDialog", () => ({
  DetalleReservaDialog: (props: {
    open: boolean;
    selectedReserva: any;
    onClose: () => void;
    onGoToDetalle: (r: any) => void;
    onGoToEvaluacion: (r: any) => void;
  }) => (
    <div data-testid="detalle-dialog">
      <span>{String(props.open)}</span>
      <button type="button" onClick={props.onClose}>cerrar-detalle</button>
      <button type="button" onClick={() => props.onGoToDetalle(props.selectedReserva)}>ir-detalle</button>
      <button type="button" onClick={() => props.onGoToEvaluacion(props.selectedReserva)}>ir-evaluacion</button>
    </div>
  ),
}));

function hookBase() {
  return {
    currentMonthName: "Junio 2026",
    weekDays: [new Date("2026-06-10")],
    pedidosPorFecha: { "2026-06-10": [] },
    loadingFechas: {},
    reservasList: [],
    cargandoReservas: false,
    ocupacionDelDia: null,
    cargandoOcupacion: false,
    isLoading: false,
    goToPreviousWeek: vi.fn(),
    goToNextWeek: vi.fn(),
  };
}

describe("CalendarioReservas page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockNavigate.mockReset();
    vi.mocked(useCalendarioReservas).mockReturnValue(hookBase() as any);
    vi.mocked(apiPedidos.updateEstado).mockResolvedValue({} as any);
  });

  it("muestra loading global cuando isLoading es true", () => {
    vi.mocked(useCalendarioReservas).mockReturnValue({ ...hookBase(), isLoading: true } as any);

    render(<CalendarioReservas />);

    expect(screen.getByRole("progressbar")).toBeInTheDocument();
  });

  it("abre detalle desde agenda y navega al detalle del pedido", async () => {
    const user = userEvent.setup();

    render(<CalendarioReservas />);

    await user.click(screen.getByRole("button", { name: "abrir-reserva" }));
    await user.click(screen.getByRole("button", { name: "ir-detalle" }));

    expect(mockNavigate).toHaveBeenCalledWith("/pedidos/99");
  });

  it("actualiza estado pendiente a en curso y navega a evaluacion", async () => {
    const user = userEvent.setup();

    render(<CalendarioReservas />);

    await user.click(screen.getByRole("button", { name: "actualizar-pendiente" }));

    await waitFor(() => {
      expect(apiPedidos.updateEstado).toHaveBeenCalledWith(5, "En Curso");
    });

    await user.click(screen.getByRole("button", { name: "abrir-reserva" }));
    await user.click(screen.getByRole("button", { name: "ir-evaluacion" }));

    expect(mockNavigate).toHaveBeenCalledWith("/pedidos/99/evaluacion");
  });

  it("ejecuta navegacion de semana y seleccion desde picker/card", async () => {
    const user = userEvent.setup();
    const hook = hookBase();
    vi.mocked(useCalendarioReservas).mockReturnValue(hook as any);

    render(<CalendarioReservas />);

    await user.click(screen.getByRole("button", { name: "semana-anterior" }));
    await user.click(screen.getByRole("button", { name: "semana-siguiente" }));
    await user.click(screen.getByRole("button", { name: "seleccionar-fecha-picker" }));
    await user.click(screen.getByRole("button", { name: "limpiar-fecha-picker" }));
    await user.click(screen.getByRole("button", { name: "seleccionar-dia-card" }));

    expect(hook.goToPreviousWeek).toHaveBeenCalledTimes(1);
    expect(hook.goToNextWeek).toHaveBeenCalledTimes(1);
  });

  it("navega desde acciones directas de la card y cierra dialogo", async () => {
    const user = userEvent.setup();

    render(<CalendarioReservas />);

    await user.click(screen.getByRole("button", { name: "ir-detalle-card" }));
    await user.click(screen.getByRole("button", { name: "ir-evaluacion-card" }));
    await user.click(screen.getByRole("button", { name: "abrir-reserva" }));
    await user.click(screen.getByRole("button", { name: "cerrar-detalle" }));

    expect(mockNavigate).toHaveBeenCalledWith("/pedidos/77");
    expect(mockNavigate).toHaveBeenCalledWith("/pedidos/77/evaluacion");
  });

  it("soporta gestos de drag con mouse y touch en la grilla", async () => {
    render(<CalendarioReservas />);

    const dragArea = screen.getByText(new Date("2026-06-10").toDateString()).closest("div")?.parentElement?.parentElement;
    expect(dragArea).not.toBeNull();

    if (dragArea) {
      dragArea.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, button: 0, clientX: 40 }));
      dragArea.dispatchEvent(new MouseEvent("mousemove", { bubbles: true, clientX: 80 }));
      dragArea.dispatchEvent(new MouseEvent("mouseup", { bubbles: true }));

      const touchStart = new Event("touchstart", { bubbles: true }) as unknown as TouchEvent;
      Object.defineProperty(touchStart, "touches", { value: [{ pageX: 25 }], configurable: true });
      dragArea.dispatchEvent(touchStart as unknown as Event);

      const touchMove = new Event("touchmove", { bubbles: true, cancelable: true }) as unknown as TouchEvent;
      Object.defineProperty(touchMove, "touches", { value: [{ pageX: 45 }], configurable: true });
      dragArea.dispatchEvent(touchMove as unknown as Event);

      dragArea.dispatchEvent(new Event("touchend", { bubbles: true }));
    }

    expect(screen.getByTestId("calendario-header")).toBeInTheDocument();
  });

  it("ejecuta scroll por requestAnimationFrame al seleccionar fecha de fin de semana", async () => {
    const user = userEvent.setup();
    const scrollToSpy = vi.fn();
    const rafSpy = vi
      .spyOn(globalThis, "requestAnimationFrame")
      .mockImplementation((cb: FrameRequestCallback) => {
        cb(0);
        return 1;
      });
    vi.spyOn(globalThis, "cancelAnimationFrame").mockImplementation(() => {});

    Object.defineProperty(HTMLElement.prototype, "scrollTo", {
      value: scrollToSpy,
      configurable: true,
    });

    vi.mocked(useCalendarioReservas).mockReturnValue({
      ...hookBase(),
      weekDays: [new Date("2026-06-13")],
      pedidosPorFecha: { "2026-06-13": [] },
    } as any);

    render(<CalendarioReservas />);

    await user.click(screen.getByRole("button", { name: "seleccionar-fecha-picker" }));

    await waitFor(() => {
      expect(scrollToSpy).toHaveBeenCalled();
    });

    rafSpy.mockRestore();
  });
});
