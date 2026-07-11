import { useNavigate, useParams } from "react-router-dom";
import { Box, Button, Dialog, DialogTitle, DialogContent, DialogActions, Typography, IconButton, Paper, Checkbox } from "@mui/material";
import { useState } from "react";
import { useHistorialStock } from "../hooks/useHistorialStock";
import { buildHistorialStockPdf } from "../utils/historialStock";
import {
  HistorialStockError,
  HistorialStockHeader,
  HistorialStockInvalidId,
  HistorialStockLoading,
  HistorialStockPorEdificio,
  HistorialStockRestricted,
  HistorialStockResumen,
  HistorialStockResumenTipos,
  HistorialStockTabla,
} from "../components/HistorialStock/HistorialStockView";
import { TablaHeader } from "../components/TablaHeader";
import { CloseOutlined, FilterListOutlined } from "@mui/icons-material";

function FilterEdificioDialog({ open, edificios, selectedId, onSelect, onClose, onApply, onClear }: {
  open: boolean;
  edificios: { id: number; nombre: string }[];
  selectedId: number | undefined;
  onSelect: (id: number | undefined) => void;
  onClose: () => void;
  onApply: () => void;
  onClear: () => void;
}) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth slotProps={{ paper: { sx: { borderRadius: 2 } } }}>
      <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", pb: 1 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <FilterListOutlined color="primary" aria-hidden="true" />
          <Typography variant="h6" sx={{ fontWeight: 600 }}>Filtrar por edificio</Typography>
        </Box>
        <IconButton size="small" onClick={onClose} aria-label="Cerrar"><CloseOutlined fontSize="small" /></IconButton>
      </DialogTitle>
      <DialogContent sx={{ pt: 2 }}>
        <Paper variant="outlined" sx={{ p: 1.5, mb: 1, cursor: "pointer", borderRadius: 1.5, border: "1px solid", borderColor: selectedId === undefined ? "primary.main" : "divider", "&:hover": { borderColor: "primary.main" } }}
          onClick={() => onSelect(undefined)}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Checkbox checked={selectedId === undefined} size="small" sx={{ p: 0 }} />
            <Typography variant="body2" sx={{ fontWeight: selectedId === undefined ? 700 : 500 }}>Todos los edificios</Typography>
          </Box>
        </Paper>
        {edificios.map(ed => (
          <Paper key={ed.id} variant="outlined" sx={{ p: 1.5, mb: 1, cursor: "pointer", borderRadius: 1.5, border: "1px solid", borderColor: selectedId === ed.id ? "primary.main" : "divider", "&:hover": { borderColor: "primary.main" } }}
            onClick={() => onSelect(ed.id)}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Checkbox checked={selectedId === ed.id} size="small" sx={{ p: 0 }} />
              <Typography variant="body2" sx={{ fontWeight: selectedId === ed.id ? 700 : 500 }}>{ed.nombre}</Typography>
            </Box>
          </Paper>
        ))}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2, flexDirection: { xs: "column", sm: "row" }, gap: 1, justifyContent: "center", '& > :not(:first-of-type)': { ml: 0 } }}>
        <Button onClick={onClear} variant="outlined" size="small"
          sx={{ flex: { sm: 1 }, width: { xs: '100%' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'grey.700', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}>
          Limpiar todo
        </Button>
        <Button onClick={onClose} variant="outlined" size="small"
          sx={{ flex: { sm: 1 }, width: { xs: '100%' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'error.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}>
          Cancelar
        </Button>
        <Button onClick={onApply} variant="outlined" size="small"
          sx={{ flex: { sm: 1 }, width: { xs: '100%' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'primary.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}>
          Filtrar
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export function HistorialStock() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [descargandoPdf, setDescargandoPdf] = useState(false);
  const [filtroEdificioOpen, setFiltroEdificioOpen] = useState(false);
  const [filtroEdificioTempId, setFiltroEdificioTempId] = useState<number | undefined>(undefined);
  const historial = useHistorialStock(id);
  const esReactivoConPrep = historial.recurso?.requierePreparacion === true;

  const handleVolver = () => navigate("/gestion-recursos");

  const handleDescargarPdf = () => {
    if (!historial.recurso || !historial.esPermitido) return;

    const nombresEdificios = historial.edificiosDisponibles.map(e => e.nombre);

    setDescargandoPdf(true);
    try {
      buildHistorialStockPdf({
        recurso: historial.recurso,
        edificio: nombresEdificios.join(" — "),
        movimientos: historial.movimientos,
        stockActual: historial.stockActual,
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
      <HistorialStockHeader
        recurso={historial.recurso}
        edificios={historial.edificiosDisponibles.map(e => e.nombre)}
        esMaterial={historial.esMaterial}
        descargandoPdf={descargandoPdf}
        onVolver={handleVolver}
        onDescargarPdf={handleDescargarPdf}
      />

      <HistorialStockResumen
        stockActual={historial.stockActual}
        totalEntradas={historial.totalEntradas}
        totalSalidas={historial.totalSalidas}
        totalMovimientos={historial.totalMovimientos}
        unidad={historial.unidad}
      />

      {!esReactivoConPrep && (
        <HistorialStockPorEdificio perEdificioStats={historial.perEdificioStats} unidad={historial.unidad} />
      )}

      <HistorialStockResumenTipos resumenPorTipo={historial.resumenPorTipo} unidad={historial.unidad} />

      {!esReactivoConPrep && Object.entries(historial.resumenPorEdificioYTipo).map(([edIdStr, resumen]) => {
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

      {!esReactivoConPrep && (
        <>
          <TablaHeader
            busqueda=""
            onBusquedaChange={() => {}}
            mostrarBusqueda={false}
            hayFiltrosActivos={historial.edificioId !== undefined}
            haySortActivo={false}
            cantidadFiltros={historial.edificioId !== undefined ? 1 : 0}
            mostrarFiltrar={true}
            mostrarOrdenar={false}
            mostrarCrear={false}
            onAbrirFiltros={() => setFiltroEdificioOpen(true)}
            filtrosChips={historial.edificioId !== undefined ? [{ label: historial.edificiosDisponibles.find(e => e.id === historial.edificioId)?.nombre ?? "Edificio", onDelete: () => historial.setEdificioId(undefined) }] : []}
            onLimpiarTodo={() => historial.setEdificioId(undefined)}
          />
          <FilterEdificioDialog
            open={filtroEdificioOpen}
            edificios={historial.edificiosDisponibles}
            selectedId={filtroEdificioTempId}
            onSelect={setFiltroEdificioTempId}
            onClose={() => setFiltroEdificioOpen(false)}
            onApply={() => { historial.setEdificioId(filtroEdificioTempId); setFiltroEdificioOpen(false); }}
            onClear={() => { setFiltroEdificioTempId(undefined); historial.setEdificioId(undefined); setFiltroEdificioOpen(false); }}
          />
        </>
      )}

      <HistorialStockTabla movimientos={historial.movimientos} unidad={historial.unidad} edificioNombreMap={historial.edificioNombreMap} ocultarEdificio={esReactivoConPrep} />
    </Box>
  );
}
