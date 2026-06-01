import { useNavigate, useParams } from "react-router-dom";
import { Box, Breadcrumbs, Typography } from "@mui/material";
import { useState } from "react";
import { useHistorialStock } from "../hooks/useHistorialStock";
import { buildHistorialStockPdf } from "../utils/historialStock";
import {
  HistorialStockError,
  HistorialStockFilterEdificio,
  HistorialStockHeader,
  HistorialStockInvalidId,
  HistorialStockLoading,
  HistorialStockPorEdificio,
  HistorialStockRestricted,
  HistorialStockResumen,
  HistorialStockResumenTipos,
  HistorialStockTabla,
} from "../components/HistorialStock/HistorialStockView";

export function HistorialStock() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [descargandoPdf, setDescargandoPdf] = useState(false);

  const historial = useHistorialStock(id);

  const handleVolver = () => navigate("/gestion-recursos");
  const handleInicio = () => navigate("/");

  const handleDescargarPdf = () => {
    if (!historial.recurso || !historial.esPermitido) return;

    const edificioNombre = historial.edificioId !== undefined
      ? historial.edificiosDisponibles.find((ed) => ed.id === historial.edificioId)?.nombre ?? null
      : historial.stockRecurso?.edificio?.nombre ?? null;

    setDescargandoPdf(true);
    try {
      buildHistorialStockPdf({
        recurso: historial.recurso,
        edificio: edificioNombre,
        movimientos: historial.movimientos,
        stockActual: historial.stockActual,
        stockReservado: historial.stockReservado,
        resumenPorTipo: historial.resumenPorTipo,
        totalEntradas: historial.totalEntradas,
        totalSalidas: historial.totalSalidas,
        unidad: historial.unidad,
        perEdificioStats: historial.perEdificioStats,
      });
    } finally {
      setDescargandoPdf(false);
    }
  };

  if (historial.loading) {
    return <HistorialStockLoading />;
  }

  if (historial.error) {
    return <HistorialStockError message={historial.error} onVolver={handleVolver} />;
  }

  if (historial.idInvalido) {
    return <HistorialStockInvalidId />;
  }

  if (historial.accesoRestringido || !historial.esPermitido) {
    return <HistorialStockRestricted onVolver={handleVolver} />;
  }

  return (
    <Box sx={{ maxWidth: 980, mx: "auto", px: { xs: 2, sm: 3 }, py: 4 }}>
      <Breadcrumbs sx={{ mb: 2 }}>
        <Typography
          color="inherit"
          sx={{ cursor: "pointer", "&:hover": { textDecoration: "underline" } }}
          onClick={handleInicio}
        >
          Inicio
        </Typography>
        <Typography
          color="inherit"
          sx={{ cursor: "pointer", "&:hover": { textDecoration: "underline" } }}
          onClick={handleVolver}
        >
          Gestión de recursos
        </Typography>
        <Typography color="text.primary">Historial de stock</Typography>
      </Breadcrumbs>

      <HistorialStockHeader
        recurso={historial.recurso}
        edificio={historial.stockRecurso?.edificio?.nombre ?? null}
        esMaterial={historial.esMaterial}
        descargandoPdf={descargandoPdf}
        onVolver={handleVolver}
        onDescargarPdf={handleDescargarPdf}
      />

      <HistorialStockResumen
        stockActual={historial.stockActual}
        stockReservado={historial.stockReservado}
        totalEntradas={historial.totalEntradas}
        totalSalidas={historial.totalSalidas}
        totalMovimientos={historial.totalMovimientos}
        unidad={historial.unidad}
      />

      <HistorialStockPorEdificio perEdificioStats={historial.perEdificioStats} unidad={historial.unidad} />

      <HistorialStockResumenTipos resumenPorTipo={historial.resumenPorTipo} unidad={historial.unidad} />

      {Object.entries(historial.resumenPorEdificioYTipo).map(([edIdStr, resumen]) => {
        const edId = Number(edIdStr);
        const nombre = historial.edificioNombreMap[edId] ?? `Edificio ${edId}`;
        return (
          <HistorialStockResumenTipos
            key={edId}
            resumenPorTipo={resumen}
            unidad={historial.unidad}
            label={`Resumen por tipo — ${nombre}`}
          />
        );
      })}

      <HistorialStockFilterEdificio
        edificioId={historial.edificioId}
        edificiosDisponibles={historial.edificiosDisponibles}
        onChange={historial.setEdificioId}
      />

      <HistorialStockTabla movimientos={historial.movimientos} unidad={historial.unidad} edificioNombreMap={historial.edificioNombreMap} />
    </Box>
  );
}
