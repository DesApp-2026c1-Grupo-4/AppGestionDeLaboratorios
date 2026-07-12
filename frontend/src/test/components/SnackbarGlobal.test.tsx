import { render, screen, act, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { SnackbarProvider } from "../../components/SnackbarGlobal";
import { useSnackbar } from "../../hooks/useSnackbar";

function TestConsumer() {
  const { mostrarSnackbar } = useSnackbar();
  return (
    <div>
      <button onClick={() => mostrarSnackbar("Mensaje de éxito", "success")}>
        mostrar-success
      </button>
      <button onClick={() => mostrarSnackbar("Mensaje de error", "error")}>
        mostrar-error
      </button>
    </div>
  );
}

describe("SnackbarGlobal / SnackbarProvider", () => {
  it("renderiza children correctamente", () => {
    render(
      <SnackbarProvider>
        <div data-testid="child">content</div>
      </SnackbarProvider>
    );
    expect(screen.getByTestId("child")).toBeInTheDocument();
  });

  it("no muestra snackbar inicialmente", () => {
    render(
      <SnackbarProvider>
        <TestConsumer />
      </SnackbarProvider>
    );
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("muestra snackbar de exito al llamar mostrarSnackbar", async () => {
    const user = userEvent.setup();
    render(
      <SnackbarProvider>
        <TestConsumer />
      </SnackbarProvider>
    );
    await user.click(screen.getByText("mostrar-success"));
    expect(screen.getByText("Mensaje de éxito")).toBeInTheDocument();
  });

  it("muestra snackbar de error al llamar mostrarSnackbar", async () => {
    const user = userEvent.setup();
    render(
      <SnackbarProvider>
        <TestConsumer />
      </SnackbarProvider>
    );
    await user.click(screen.getByText("mostrar-error"));
    expect(screen.getByText("Mensaje de error")).toBeInTheDocument();
  });

  it("cierra la snackbar al hacer click en el boton de cerrar", async () => {
    const user = userEvent.setup();
    render(
      <SnackbarProvider>
        <TestConsumer />
      </SnackbarProvider>
    );
    await user.click(screen.getByText("mostrar-success"));
    expect(screen.getByText("Mensaje de éxito")).toBeInTheDocument();
    const closeButton = screen.getByRole("button", { name: /Close/i });
    await user.click(closeButton);
    await waitFor(() => {
      expect(screen.queryByText("Mensaje de éxito")).not.toBeInTheDocument();
    });
  });
});
