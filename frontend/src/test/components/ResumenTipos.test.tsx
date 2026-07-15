import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ResumenTipos } from "../../components/ResumenTipos";

const config = {
  ingreso: { label: "Ingreso", color: "success" as const },
  egreso: { label: "Egreso", color: "error" as const },
  ajuste: { label: "Ajuste", color: "warning" as const },
};

describe("ResumenTipos", () => {
  it("muestra titulo por defecto cuando no se provee", () => {
    render(
      <ResumenTipos
        data={{}}
        config={config}
        order={["ingreso"]}
      />
    );
    expect(screen.getByText("Resumen por tipo")).toBeInTheDocument();
  });

  it("muestra titulo personalizado", () => {
    render(
      <ResumenTipos
        title="Estadísticas"
        data={{}}
        config={config}
        order={["ingreso"]}
      />
    );
    expect(screen.getByText("Estadísticas")).toBeInTheDocument();
  });

  it("muestra chips con valores correctos", () => {
    render(
      <ResumenTipos
        title="Resumen"
        data={{ ingreso: 10, egreso: 5 }}
        config={config}
        order={["ingreso", "egreso"]}
      />
    );
    expect(screen.getByText("Ingreso: 10")).toBeInTheDocument();
    expect(screen.getByText("Egreso: 5")).toBeInTheDocument();
  });

  it("muestra chips con unidad cuando se provee", () => {
    render(
      <ResumenTipos
        title="Resumen"
        data={{ ingreso: 10 }}
        config={config}
        order={["ingreso"]}
        unidad="unidades"
      />
    );
    expect(screen.getByText("Ingreso: 10 unidades")).toBeInTheDocument();
  });

  it("muestra 0 para tipos sin datos", () => {
    render(
      <ResumenTipos
        title="Resumen"
        data={{}}
        config={config}
        order={["ingreso", "ajuste"]}
      />
    );
    expect(screen.getByText("Ingreso: 0")).toBeInTheDocument();
    expect(screen.getByText("Ajuste: 0")).toBeInTheDocument();
  });

  it("no renderiza nada para configuracion faltante", () => {
    render(
      <ResumenTipos
        title="Resumen"
        data={{}}
        config={config}
        order={["no_existe"]}
      />
    );
    expect(screen.queryByText("no_existe: 0")).not.toBeInTheDocument();
  });
});
