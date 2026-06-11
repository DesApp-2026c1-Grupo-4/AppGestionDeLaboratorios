import { jsPDF } from "jspdf";
import type { MovimientoStock, Recurso, TipoMovimientoStock } from "../types";

export interface PerEdificioStats {
  edificioId: number;
  nombre: string;
  stockActual: number;
  totalEntradas: number;
  totalSalidas: number;
  totalMovimientos: number;
}

export type HistorialStockResumen = Record<TipoMovimientoStock, number>;

export const TIPO_CONFIG: Record<TipoMovimientoStock, { label: string; color: "success" | "info" | "warning" | "error" | "default"; signo: "+" | "-" }> = {
  ingreso: { label: "Ingreso", color: "success", signo: "+" },
  en_uso: { label: "En uso", color: "info", signo: "-" },
  desecho: { label: "Desecho", color: "warning", signo: "-" },
  rotura: { label: "Rotura", color: "error", signo: "-" },
  expirado: { label: "Expirado", color: "default", signo: "-" },
};

export const TIPOS_ORDEN: TipoMovimientoStock[] = ["ingreso", "en_uso", "desecho", "rotura", "expirado"];

export function formatFecha(iso: string): string {
  return new Date(iso).toLocaleString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function sanitizeFileName(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
}

export function sumByTipos(movimientos: MovimientoStock[]): HistorialStockResumen {
  return movimientos.reduce<HistorialStockResumen>((acc, movimiento) => {
    if (movimiento.tipo in acc) {
      acc[movimiento.tipo] += movimiento.cantidad;
    }
    return acc;
  }, {
    ingreso: 0,
    en_uso: 0,
    desecho: 0,
    rotura: 0,
    expirado: 0,
  });
}

export function buildHistorialStockPdf(params: {
  recurso: Recurso;
  edificio?: string | null;
  movimientos: MovimientoStock[];
  stockActual: number | null;
  stockReservado: number;
  resumenPorTipo: HistorialStockResumen;
  totalEntradas: number;
  totalSalidas: number;
  unidad: string;
  perEdificioStats?: PerEdificioStats[];
}): string {
  const { recurso, edificio, movimientos, stockActual, stockReservado, resumenPorTipo, totalEntradas, totalSalidas, unidad, perEdificioStats } = params;
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const marginX = 34;
  const marginY = 34;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const usableWidth = pageWidth - marginX * 2;
  const gap = 14;
  const headerHeight = 102;
  const cardRadius = 5;
  let cursorY = marginY;

  const ensureSpace = (height: number) => {
    if (cursorY + height > pageHeight - marginY) {
      doc.addPage();
      cursorY = marginY;
    }
  };

  

  const drawCard = (x: number, y: number, width: number, height: number, fill: [number, number, number], stroke: [number, number, number]) => {
    doc.setFillColor(fill[0], fill[1], fill[2]);
    doc.setDrawColor(stroke[0], stroke[1], stroke[2]);
    doc.setLineWidth(1);
    doc.roundedRect(x, y, width, height, cardRadius, cardRadius, "FD");
  };

  const drawSmallCard = (
    x: number,
    y: number,
    width: number,
    height: number,
    title: string,
    value: string,
    detail: string,
    accent: [number, number, number],
  ) => {
    drawCard(x, y, width, height, [255, 255, 255], [226, 232, 240]);
    doc.setFillColor(accent[0], accent[1], accent[2]);
    doc.roundedRect(x - 1, y, 4, height, 0, 0, "F");
    doc.setFont("helvetica", "normal");
    doc.setTextColor(71, 85, 105);
    doc.setFontSize(9);
    doc.text(title.toUpperCase(), x + 16, y + 22);
    doc.setTextColor(accent[0], accent[1], accent[2]);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text(value, x + 16, y + 43);
    doc.setTextColor(100, 116, 139);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(detail, x + 16, y + height - 12);
  };

  const drawPillCard = (x: number, y: number, width: number, height: number, label: string, value: string, accent: [number, number, number]) => {
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(accent[0], accent[1], accent[2]);
    doc.setLineWidth(1);
    doc.roundedRect(x, y, width, height, 4, 4, "FD");
    doc.setTextColor(accent[0], accent[1], accent[2]);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text(label, x + 10, y + 18);
    doc.setTextColor(31, 41, 55);
    doc.setFontSize(11);
    doc.text(value, x + 10, y + 34);
  };

  const drawSectionTitle = (title: string, subtitle?: string) => {
    ensureSpace(subtitle ? 40 : 24);
    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text(title, marginX, cursorY);
    if (subtitle) {
      doc.setTextColor(100, 116, 139);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.text(subtitle, marginX, cursorY + 14);
      cursorY += 24;
    } else {
      cursorY += 16;
    }
  };

  const typeAccent: Record<TipoMovimientoStock, [number, number, number]> = {
    ingreso: [21, 128, 61],
    en_uso: [37, 99, 235],
    desecho: [180, 83, 9],
    rotura: [185, 28, 28],
    expirado: [71, 85, 105],
  };

  const renderHeader = () => {
    doc.setFillColor(17, 24, 39);
    doc.roundedRect(marginX, cursorY, usableWidth, headerHeight, 8, 8, "F");
    doc.setFillColor(37, 99, 235);
    doc.roundedRect(marginX, cursorY, 8, headerHeight, 0, 0, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("Historial de stock", marginX + 22, cursorY + 32);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(203, 213, 225);
    doc.text("Reporte de movimientos y stock actual", marginX + 22, cursorY + 50);
    doc.text(`Generado el ${new Date().toLocaleString("es-AR")}`, marginX + 22, cursorY + 66);

    const resourceBoxX = marginX + usableWidth - 228;
    const resourceBoxY = cursorY + Math.round((headerHeight - 84) / 2);
    const resourceBoxW = 206;
    const resourceBoxH = 84;
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(resourceBoxX, resourceBoxY, resourceBoxW, resourceBoxH, 6, 6, "FD");
    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("Recurso", resourceBoxX + 14, resourceBoxY + 20);
    doc.setFontSize(15);
    doc.text(recurso.nombre, resourceBoxX + 14, resourceBoxY + 38);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(71, 85, 105);
    doc.setFontSize(9);
    const prefixTipo = recurso.tipo?.nombre === "material" ? "Material" : "Reactivo";
    doc.text(`${prefixTipo} - ${edificio ?? "Sin edificio"}`, resourceBoxX + 14, resourceBoxY + 68);

    cursorY += headerHeight + 22;
  };

  const drawCompactHeader = (pageNumber: number) => {
    const compactH = 36;
    doc.setFillColor(17, 24, 39);
    doc.roundedRect(marginX, marginY, usableWidth, compactH, 6, 6, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text(`Historial de stock - ${recurso.nombre}`, marginX + 12, marginY + 22);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(203, 213, 225);
    doc.text(`Página ${pageNumber}`, marginX + usableWidth - 70, marginY + 22);
    return compactH;
  };

  renderHeader();

  drawSectionTitle("Resumen general", "Indicadores clave del comportamiento del stock");
  const cardWidth3 = (usableWidth - gap * 2) / 3;
  const cardWidth2 = (usableWidth - gap) / 2;
  const cardHeight = 76;
  drawSmallCard(marginX, cursorY, cardWidth3, cardHeight, "Stock actual", `${Math.trunc(stockActual ?? 0)}`, unidad, [37, 99, 235]);
  drawSmallCard(marginX + cardWidth3 + gap, cursorY, cardWidth3, cardHeight, "Stock reservado", `${Math.trunc(stockReservado)}`, unidad, [180, 83, 9]);
  drawSmallCard(marginX + (cardWidth3 + gap) * 2, cursorY, cardWidth3, cardHeight, "Total entradas", `${Math.trunc(totalEntradas)}`, unidad, [21, 128, 61]);
  drawSmallCard(marginX, cursorY + cardHeight + gap, cardWidth2, cardHeight, "Total salidas", `${Math.trunc(totalSalidas)}`, unidad, [185, 28, 28]);
  drawSmallCard(marginX + cardWidth2 + gap, cursorY + cardHeight + gap, cardWidth2, cardHeight, "Movimientos", `${movimientos.length}`, "registros", [15, 23, 42]);
  cursorY += cardHeight * 2 + gap + 28;

  drawSectionTitle("Resumen por tipo de movimiento", "Cantidad total acumulada por categoría");
  const pillGap = 12;
  const pillWidth = (usableWidth - pillGap * 2) / 3;
  const pillHeight = 54;
  const summaryRows: TipoMovimientoStock[][] = [["ingreso", "en_uso", "desecho"], ["rotura", "expirado"]];
  summaryRows.forEach((row, rowIndex) => {
    const rowY = cursorY + rowIndex * (pillHeight + 12);
    row.forEach((tipo, colIndex) => {
      const width = rowIndex === 1 ? (usableWidth - pillGap) / 2 : pillWidth;
      const x = marginX + colIndex * (width + pillGap);
      const cfg = TIPO_CONFIG[tipo];
      drawPillCard(x, rowY, width, pillHeight, cfg.label, `${Math.trunc(resumenPorTipo[tipo])} ${unidad}`, typeAccent[tipo]);
    });
  });
  cursorY += pillHeight * 2 + 34;

  if (perEdificioStats && perEdificioStats.length > 0) {
    drawSectionTitle("Desglose por edificio", "Indicadores de stock y movimientos por edificio");
    const edCardW = (usableWidth - gap) / 2;
    const edCardH = 100;
    ensureSpace(edCardH + 12);
    perEdificioStats.slice(0, 4).forEach((entry, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = marginX + col * (edCardW + gap);
      const y = cursorY + row * (edCardH + gap);
      drawCard(x, y, edCardW, edCardH, [255, 255, 255], [203, 213, 225]);
      doc.setFillColor(37, 99, 235);
      doc.roundedRect(x, y, edCardW, 22, 4, 4, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.text(entry.nombre, x + 12, y + 14);
      const stats: { label: string; value: number; color: [number, number, number] }[] = [
        { label: "Stock actual", value: Math.trunc(entry.stockActual), color: [37, 99, 235] },
        { label: "Total entradas", value: Math.trunc(entry.totalEntradas), color: [21, 128, 61] },
        { label: "Total salidas", value: Math.trunc(entry.totalSalidas), color: [185, 28, 28] },
        { label: "Movimientos", value: entry.totalMovimientos, color: [15, 23, 42] },
      ];
      stats.forEach((s, si) => {
        const sx = x + 10 + (si % 2) * ((edCardW - 24) / 2 + 8);
        const sy = y + 32 + Math.floor(si / 2) * 34;
        doc.setTextColor(71, 85, 105);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7);
        doc.text(s.label.toUpperCase(), sx, sy);
        doc.setTextColor(s.color[0], s.color[1], s.color[2]);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        doc.text(String(s.value), sx, sy + 12);
        doc.setTextColor(100, 116, 139);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7);
        doc.text(unidad, sx + doc.getTextWidth(String(s.value)) + 10, sy + 12);
      });
    });
    const numRows = Math.ceil(Math.min(perEdificioStats.length, 4) / 2);
    cursorY += numRows * (edCardH + gap) + 6;
  }


  drawSectionTitle("Movimientos", "Detalle cronológico con el tipo y la cantidad asociada");
  const tableHeaderHeight = 24;
  const tableRowHeight = 32;
  const fechaW = 150;
  const tipoW = 90;
  const pedidoW = 70;
  const tableGroupPadding = 10;
  const rowGap = 6;
  const tableContentX = marginX + tableGroupPadding;
  const tableContentWidth = usableWidth - tableGroupPadding * 2;
  const rowBlockHeight = tableRowHeight + rowGap;
  const pageBottomY = pageHeight - marginY;
  const titleSpace = 24;

  const drawMovementsHeader = (headerY: number) => {
    doc.setFillColor(241, 245, 249);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(tableContentX, headerY, tableContentWidth, tableHeaderHeight, 4, 4, "FD");
    doc.setTextColor(51, 65, 85);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("Fecha", tableContentX + 12, headerY + 16);
    doc.text("Tipo", tableContentX + fechaW + 12, headerY + 16);
    doc.text("Pedido", tableContentX + fechaW + tipoW + 12, headerY + 16);
    doc.text("Cantidad", tableContentX + fechaW + tipoW + pedidoW + 12, headerY + 16);
  };

  const drawMovementsRow = (movimiento: MovimientoStock, rowY: number, index: number) => {
    const accent = typeAccent[movimiento.tipo];
    const background = index % 2 === 0 ? [250, 252, 255] as [number, number, number] : [255, 255, 255] as [number, number, number];
    doc.setFillColor(background[0], background[1], background[2]);
    doc.setDrawColor(229, 231, 235);
    doc.roundedRect(tableContentX, rowY, tableContentWidth, tableRowHeight, 3, 3, "F");
    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(formatFecha(movimiento.fecha), tableContentX + 12, rowY + 20);
    doc.setDrawColor(accent[0], accent[1], accent[2]);
    doc.setTextColor(accent[0], accent[1], accent[2]);
    doc.setFont("helvetica", "bold");
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(tableContentX + fechaW + 12, rowY + 7, 78, 18, 4, 4, "FD");
    doc.text(TIPO_CONFIG[movimiento.tipo].label, tableContentX + fechaW + 20, rowY + 19);
    doc.setTextColor(55, 65, 81);
    doc.setFontSize(9);
    const pedidoLabel = movimiento.pedidoId != null ? `#${movimiento.pedidoId}` : "—";
    doc.text(pedidoLabel, tableContentX + fechaW + tipoW + 12, rowY + 20);
    doc.setFontSize(10);
    doc.text(`${TIPO_CONFIG[movimiento.tipo].signo}${Math.trunc(movimiento.cantidad)} ${unidad}`, tableContentX + fechaW + tipoW + pedidoW + 12, rowY + 20);
  };

  if (movimientos.length === 0) {
    const groupHeight = tableGroupPadding * 2 + tableHeaderHeight + 50;
    drawCard(marginX, cursorY, usableWidth, groupHeight, [255, 255, 255], [226, 232, 240]);
    drawMovementsHeader(cursorY + tableGroupPadding);
    doc.setFillColor(250, 252, 255);
    doc.roundedRect(tableContentX, cursorY + tableGroupPadding + tableHeaderHeight + 8, tableContentWidth, 44, 3, 3, "F");
    doc.setTextColor(71, 85, 105);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.text("Sin movimientos registrados.", tableContentX + 16, cursorY + tableGroupPadding + tableHeaderHeight + 35);
  } else {
    let rowIndex = 0;
    let rowsRemaining = movimientos.slice();
    let pageIndex = 0;

    const initialTop = cursorY;
    while (rowsRemaining.length > 0) {
      // compute available rows for this page based on remaining vertical space
      let availableRowsThisPage: number;
      if (pageIndex === 0) {
        const availableHeight = pageBottomY - initialTop - titleSpace - tableGroupPadding * 2 - tableHeaderHeight - 6;
        availableRowsThisPage = Math.max(1, Math.floor(availableHeight / rowBlockHeight));
      } else {
        const compactH = 36; // same value as drawCompactHeader
        const pageTopAfterCompact = marginY + compactH + 8;
        const availableHeight = pageBottomY - pageTopAfterCompact - titleSpace - tableGroupPadding * 2 - tableHeaderHeight - 6;
        availableRowsThisPage = Math.max(1, Math.floor(availableHeight / rowBlockHeight));
      }

      const rowsOnThisPage = rowsRemaining.slice(0, availableRowsThisPage);
      rowsRemaining = rowsRemaining.slice(availableRowsThisPage);

      if (pageIndex > 0) {
        doc.addPage();
      }

      let pageTop: number;
      if (pageIndex === 0) {
        pageTop = initialTop;
      } else {
        const compactH = drawCompactHeader(pageIndex + 1);
        pageTop = marginY + compactH + 8;
      }

      const pageBoxHeight = tableGroupPadding * 2 + tableHeaderHeight + 6 + rowsOnThisPage.length * rowBlockHeight - rowGap;
      drawCard(marginX, pageTop, usableWidth, pageBoxHeight, [255, 255, 255], [226, 232, 240]);

      let rowY = pageTop + tableGroupPadding;
      drawMovementsHeader(rowY);
      rowY += tableHeaderHeight + 6;

      rowsOnThisPage.forEach((movimiento) => {
        drawMovementsRow(movimiento, rowY, rowIndex);
        rowY += rowBlockHeight;
        rowIndex += 1;
      });

      pageIndex += 1;
    }
  }

  const nombreArchivo = `historial-stock-${sanitizeFileName(recurso.nombre)}.pdf`;
  doc.save(nombreArchivo);
  return nombreArchivo;
}
