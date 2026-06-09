import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MaterialesDescarteTable } from "../../components/PostClase/MaterialesDescarteTable";

vi.mock("@mui/icons-material", () => ({
  Edit: () => null,
  Inventory2Outlined: () => null,
}));

const getUnidad = () => "unidades";
const getCantidadMaximaDescarte = () => 10;
const getEdificiosParaRecurso = () => [{ id: 1, nombre: "Edificio A", cantidad: 10 }];
const onRegistrar = vi.fn();

const material = {
  id: 5,
  recurso: { id: 5, nombre: "Pipetas", unidad: "unidades", tipo: { id: 1, nombre: "Material" } },
  cantidad: 8,
};

describe("MaterialesDescarteTable", () => {
  it("muestra 'Este pedido no tiene materiales' cuando lista vacía", () => {
    render(
      <MaterialesDescarteTable
        materiales={[]}
        getExistentesParaTipo={() => []}
        getUnidad={getUnidad}
        getCantidadMaximaDescarte={getCantidadMaximaDescarte}
        getEdificiosParaRecurso={getEdificiosParaRecurso}
        onRegistrar={onRegistrar}
      />
    );
    expect(screen.getByText("Este pedido no tiene materiales.")).toBeInTheDocument();
  });

  it("muestra columnas para material con 'Sin registro' cuando no hay entradas", () => {
    render(
      <MaterialesDescarteTable
        materiales={[material]}
        getExistentesParaTipo={() => []}
        getUnidad={getUnidad}
        getCantidadMaximaDescarte={getCantidadMaximaDescarte}
        getEdificiosParaRecurso={getEdificiosParaRecurso}
        onRegistrar={onRegistrar}
      />
    );
    expect(screen.getByText("Pipetas")).toBeInTheDocument();
    expect(screen.getByText(/10 unidades/)).toBeInTheDocument();
    const chips = screen.getAllByText("Sin registro");
    expect(chips.length).toBe(2);
  });

  it("muestra chip con cantidad cuando existen entradas de expirado", () => {
    render(
      <MaterialesDescarteTable
        materiales={[material]}
        getExistentesParaTipo={(_, tipo) =>
          tipo === "expirado"
            ? [{ movimientoId: 1, cantidad: 3, edificioId: 1 }]
            : []
        }
        getUnidad={getUnidad}
        getCantidadMaximaDescarte={getCantidadMaximaDescarte}
        getEdificiosParaRecurso={getEdificiosParaRecurso}
        onRegistrar={onRegistrar}
      />
    );
    expect(screen.getByText("3 unidades")).toBeInTheDocument();
    expect(screen.getAllByText("Sin registro").length).toBe(1);
  });

  it("llama a onRegistrar al hacer clic en el botón de editar de expirado", async () => {
    const user = userEvent.setup();
    const onRegistrar = vi.fn();
    render(
      <MaterialesDescarteTable
        materiales={[material]}
        getExistentesParaTipo={() => []}
        getUnidad={getUnidad}
        getCantidadMaximaDescarte={() => 10}
        getEdificiosParaRecurso={getEdificiosParaRecurso}
        onRegistrar={onRegistrar}
      />
    );
    const editBtns = screen.getAllByRole("button");
    await user.click(editBtns[0]);
    expect(onRegistrar).toHaveBeenCalledOnce();
    const target = onRegistrar.mock.calls[0][0];
    expect(target.recurso.id).toBe(5);
    expect(target.tipo).toBe("expirado");
  });

  it("llama a onRegistrar con tipo rotura al hacer clic en el botón de editar de rotura", async () => {
    const user = userEvent.setup();
    const onRegistrar = vi.fn();
    render(
      <MaterialesDescarteTable
        materiales={[material]}
        getExistentesParaTipo={() => []}
        getUnidad={getUnidad}
        getCantidadMaximaDescarte={() => 10}
        getEdificiosParaRecurso={getEdificiosParaRecurso}
        onRegistrar={onRegistrar}
      />
    );
    const editBtns = screen.getAllByRole("button");
    await user.click(editBtns[1]);
    expect(onRegistrar).toHaveBeenCalledOnce();
    const target = onRegistrar.mock.calls[0][0];
    expect(target.recurso.id).toBe(5);
    expect(target.tipo).toBe("rotura");
  });
});
