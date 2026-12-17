import { Router } from "express";
import Decimal from "decimal.js";
import { buildCostListWorkbook, type CostListCell, type CostListColumn } from "../lib/costListWorkbook.js";
import { prisma } from "../db.js";
import { asyncHandler } from "../lib/asyncHandler.js";
import { getFormulaBreakdown } from "../services/FormulaService.js";
import { priceFromCost, icdPriceFromCost } from "../services/PricingService.js";
import { fmtTotal, fmtUnitCost, fmtPct } from "../lib/exportFormat.js";

export const calculationsRouter = Router();

calculationsRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    const calcs = await prisma.calculation.findMany({
      include: { product: true, color: true, formula: true },
      orderBy: { createdAt: "desc" },
    });
    res.json(calcs.map(serializeCalculation));
  })
);

function serializeCalculation(c: Awaited<ReturnType<typeof prisma.calculation.findMany>>[number] & { product: any; color: any; formula: any }) {
  return {
    id: c.id,
    product: { id: c.product.id, code: c.product.code, name: c.product.name, kind: c.product.kind },
    color: { id: c.color.id, code: c.color.code, name: c.color.name },
    setSize: c.formula.commercialVolume.toString() + " " + c.formula.commercialVolumeUnit,
    baseCost: c.baseCost.toString(),
    concentrateCost: c.concentrateCost.toString(),
    partBCost: c.partBCost.toString(),
    totalCostPerSet: c.totalCostPerSet.toString(),
    costPerLiter: c.costPerLiter?.toString() ?? null,
    contributionPct: c.contributionPct.toString(),
    sellingPricePerLiter: c.sellingPricePerLiter?.toString() ?? null,
    sellingPricePerSet: c.sellingPricePerSet.toString(),
    icdPct: c.icdPct.toString(),
    icdSellingPricePerLiter: c.icdSellingPricePerLiter?.toString() ?? null,
    icdSellingPricePerSet: c.icdSellingPricePerSet.toString(),
    currency: c.currency,
    isIncomplete: c.isIncomplete,
    incompleteReason: c.incompleteReason,
    createdAt: c.createdAt,
  };
}

async function buildCalculationFromFormula(formulaId: string, contributionPct: string, icdPct: string) {
  const breakdown = await getFormulaBreakdown(formulaId);
  const pct = new Decimal(contributionPct);
  const icd = new Decimal(icdPct);
  const pricing =
    !breakdown.isIncomplete && breakdown.costPerLiter
      ? priceFromCost({ costPerLiter: breakdown.costPerLiter, costPerSet: breakdown.totalCostPerSet, contributionPct: pct })
      : null;
  const icdPricing =
    !breakdown.isIncomplete && breakdown.costPerLiter
      ? icdPriceFromCost({ costPerLiter: breakdown.costPerLiter, costPerSet: breakdown.totalCostPerSet, icdPct: icd })
      : null;
  return { breakdown, pricing, icdPricing, pct, icd };
}

calculationsRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const { formulaId, contributionPct, icdPct } = req.body as { formulaId: string; contributionPct?: string; icdPct?: string };
    const settings = await prisma.setting.findUnique({ where: { id: 1 } });
    const pctStr = contributionPct ?? settings?.defaultContributionPct.toString() ?? "0.5";
    const icdPctStr = icdPct ?? settings?.defaultIcdPct.toString() ?? "0.15";

    const { breakdown, pricing, icdPricing } = await buildCalculationFromFormula(formulaId, pctStr, icdPctStr);

    const calculation = await prisma.calculation.create({
      data: {
        productId: breakdown.productId,
        colorId: breakdown.colorId,
        formulaId,
        contributionPct: new Decimal(pctStr),
        icdPct: new Decimal(icdPctStr),
        currency: breakdown.currency,
        baseCost: breakdown.baseCost,
        concentrateCost: breakdown.concentrateCost,
        partBCost: breakdown.partBCost,
        totalCostPerSet: breakdown.totalCostPerSet,
        setSizeLiters: breakdown.setSizeLiters,
        costPerLiter: breakdown.costPerLiter,
        sellingPricePerLiter: pricing?.sellingPricePerLiter,
        sellingPricePerSet: pricing?.sellingPricePerSet ?? breakdown.totalCostPerSet,
        icdSellingPricePerLiter: icdPricing?.sellingPricePerLiter,
        icdSellingPricePerSet: icdPricing?.sellingPricePerSet ?? breakdown.totalCostPerSet,
        isIncomplete: breakdown.isIncomplete,
        incompleteReason: breakdown.incompleteReason,
        items: {
          create: breakdown.lines.map((l) => ({
            componentId: l.componentId,
            role: l.role,
            description: l.description,
            quantity: new Decimal(l.quantity),
            unit: l.unit,
            unitCost: l.cost ? undefined : undefined,
            appliedCost: new Decimal(0),
            currency: breakdown.currency,
            componentCostId: l.componentCostId,
            costVersionId: l.costVersionId,
          })),
        },
      },
      include: { product: true, color: true, formula: true },
    });

    // Segunda pasada: completar unitCost/appliedCost reales por línea (join simple, evita duplicar el motor de cálculo en la ruta)
    for (const line of breakdown.lineResults) {
      const dbLine = breakdown.lines.find((l) => l.componentId === line.componentId);
      if (!dbLine) continue;
      await prisma.calculationItem.updateMany({
        where: { calculationId: calculation.id, componentId: line.componentId },
        data: { unitCost: line.unitCost ? new Decimal(line.unitCost) : null, appliedCost: new Decimal(line.appliedCost) },
      });
    }

    res.status(201).json(serializeCalculation(calculation));
  })
);

calculationsRouter.put(
  "/:id/contribution",
  asyncHandler(async (req, res) => {
    const { contributionPct } = req.body as { contributionPct: string };
    const existing = await prisma.calculation.findUniqueOrThrow({ where: { id: req.params.id } });
    const pct = new Decimal(contributionPct);
    const pricing = existing.costPerLiter
      ? priceFromCost({ costPerLiter: existing.costPerLiter, costPerSet: existing.totalCostPerSet, contributionPct: pct })
      : null;
    const updated = await prisma.calculation.update({
      where: { id: req.params.id },
      data: {
        contributionPct: pct,
        sellingPricePerLiter: pricing?.sellingPricePerLiter,
        sellingPricePerSet: pricing?.sellingPricePerSet ?? existing.totalCostPerSet,
      },
      include: { product: true, color: true, formula: true },
    });
    res.json(serializeCalculation(updated));
  })
);

calculationsRouter.put(
  "/:id/icd",
  asyncHandler(async (req, res) => {
    const { icdPct } = req.body as { icdPct: string };
    const existing = await prisma.calculation.findUniqueOrThrow({ where: { id: req.params.id } });
    const pct = new Decimal(icdPct);
    const icdPricing = existing.costPerLiter
      ? icdPriceFromCost({ costPerLiter: existing.costPerLiter, costPerSet: existing.totalCostPerSet, icdPct: pct })
      : null;
    const updated = await prisma.calculation.update({
      where: { id: req.params.id },
      data: {
        icdPct: pct,
        icdSellingPricePerLiter: icdPricing?.sellingPricePerLiter,
        icdSellingPricePerSet: icdPricing?.sellingPricePerSet ?? existing.totalCostPerSet,
      },
      include: { product: true, color: true, formula: true },
    });
    res.json(serializeCalculation(updated));
  })
);

calculationsRouter.post(
  "/:id/duplicate",
  asyncHandler(async (req, res) => {
    const { useCurrentCosts } = req.body as { useCurrentCosts?: boolean };
    const original = await prisma.calculation.findUniqueOrThrow({ where: { id: req.params.id } });
    if (useCurrentCosts) {
      const { breakdown, pricing, icdPricing } = await buildCalculationFromFormula(
        original.formulaId,
        original.contributionPct.toString(),
        original.icdPct.toString()
      );
      const created = await prisma.calculation.create({
        data: {
          productId: breakdown.productId,
          colorId: breakdown.colorId,
          formulaId: original.formulaId,
          contributionPct: original.contributionPct,
          icdPct: original.icdPct,
          currency: breakdown.currency,
          baseCost: breakdown.baseCost,
          concentrateCost: breakdown.concentrateCost,
          partBCost: breakdown.partBCost,
          totalCostPerSet: breakdown.totalCostPerSet,
          setSizeLiters: breakdown.setSizeLiters,
          costPerLiter: breakdown.costPerLiter,
          sellingPricePerLiter: pricing?.sellingPricePerLiter,
          sellingPricePerSet: pricing?.sellingPricePerSet ?? breakdown.totalCostPerSet,
          icdSellingPricePerLiter: icdPricing?.sellingPricePerLiter,
          icdSellingPricePerSet: icdPricing?.sellingPricePerSet ?? breakdown.totalCostPerSet,
          isIncomplete: breakdown.isIncomplete,
          incompleteReason: breakdown.incompleteReason,
        },
        include: { product: true, color: true, formula: true },
      });
      res.status(201).json(serializeCalculation(created));
      return;
    }
    const created = await prisma.calculation.create({
      data: {
        productId: original.productId,
        colorId: original.colorId,
        formulaId: original.formulaId,
        contributionPct: original.contributionPct,
        icdPct: original.icdPct,
        currency: original.currency,
        baseCost: original.baseCost,
        concentrateCost: original.concentrateCost,
        partBCost: original.partBCost,
        totalCostPerSet: original.totalCostPerSet,
        setSizeLiters: original.setSizeLiters,
        costPerLiter: original.costPerLiter,
        sellingPricePerLiter: original.sellingPricePerLiter,
        sellingPricePerSet: original.sellingPricePerSet,
        icdSellingPricePerLiter: original.icdSellingPricePerLiter,
        icdSellingPricePerSet: original.icdSellingPricePerSet,
        isIncomplete: original.isIncomplete,
        incompleteReason: original.incompleteReason,
      },
      include: { product: true, color: true, formula: true },
    });
    res.status(201).json(serializeCalculation(created));
  })
);

calculationsRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    await prisma.calculation.delete({ where: { id: req.params.id } });
    res.status(204).send();
  })
);

calculationsRouter.get(
  "/:id/compare-current",
  asyncHandler(async (req, res) => {
    const original = await prisma.calculation.findUniqueOrThrow({ where: { id: req.params.id } });
    const current = await getFormulaBreakdown(original.formulaId);
    const variance =
      current.totalCostPerSet && !original.totalCostPerSet.isZero()
        ? current.totalCostPerSet.sub(original.totalCostPerSet).div(original.totalCostPerSet).mul(100)
        : new Decimal(0);
    res.json({
      original: { totalCostPerSet: original.totalCostPerSet.toString(), costPerLiter: original.costPerLiter?.toString() ?? null },
      current: {
        totalCostPerSet: current.totalCostPerSet.toString(),
        costPerLiter: current.costPerLiter?.toString() ?? null,
        isIncomplete: current.isIncomplete,
        incompleteReason: current.incompleteReason,
      },
      variancePct: variance.toString(),
    });
  })
);

calculationsRouter.get(
  "/export/xlsx",
  asyncHandler(async (_req, res) => {
    const calcs = await prisma.calculation.findMany({ include: { product: true, color: true, formula: true }, orderBy: { createdAt: "desc" } });
    // Montos como números reales (no texto) para que Excel pueda sumar/ordenar;
    // el redondeo de presentación es el mismo de exportFormat.
    const num = (s: string) => (s === "" ? null : Number(s));
    const columns: CostListColumn[] = [
      { header: "Producto" },
      { header: "Código Producto" },
      { header: "Color" },
      { header: "Código Color" },
      { header: "Tipo" },
      { header: "Tamaño Conjunto" },
      { header: "Costo Base", numFmt: "0.00" },
      { header: "Costo Concentrados", numFmt: "0.00" },
      { header: "Costo Parte B", numFmt: "0.00" },
      { header: "Costo Total", numFmt: "0.00" },
      { header: "Costo/L", numFmt: "0.0000" },
      { header: "Contribución", numFmt: "0.00%" },
      { header: "Precio Sugerido/L", numFmt: "0.0000" },
      { header: "Precio Sugerido/Conjunto", numFmt: "0.00" },
      { header: "ICD %", numFmt: "0.00%" },
      { header: "Precio ICD/L", numFmt: "0.0000" },
      { header: "Precio ICD/Conjunto", numFmt: "0.00" },
      { header: "Moneda" },
      { header: "Fecha de Cálculo", numFmt: "dd/mm/yyyy hh:mm" },
    ];
    const rows: CostListCell[][] = calcs.map((c) => [
      c.product.name,
      c.product.code,
      c.color.name ?? "",
      c.color.code,
      c.product.kind,
      `${c.formula.commercialVolume.toString()} ${c.formula.commercialVolumeUnit}`,
      num(fmtTotal(c.baseCost)),
      num(fmtTotal(c.concentrateCost)),
      num(fmtTotal(c.partBCost)),
      num(fmtTotal(c.totalCostPerSet)),
      num(fmtUnitCost(c.costPerLiter)),
      c.contributionPct === null ? null : c.contributionPct.toNumber(),
      num(fmtUnitCost(c.sellingPricePerLiter)),
      num(fmtTotal(c.sellingPricePerSet)),
      c.icdPct.toNumber(),
      num(fmtUnitCost(c.icdSellingPricePerLiter)),
      num(fmtTotal(c.icdSellingPricePerSet)),
      c.currency,
      c.createdAt,
    ]);
    const buffer = await buildCostListWorkbook(columns, rows, new Date());
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", `attachment; filename="lista-de-costos-${Date.now()}.xlsx"`);
    res.send(buffer);
  })
);

calculationsRouter.get(
  "/export/csv",
  asyncHandler(async (_req, res) => {
    const calcs = await prisma.calculation.findMany({ include: { product: true, color: true, formula: true }, orderBy: { createdAt: "desc" } });
    const header = [
      "Producto",
      "Código Producto",
      "Color",
      "Código Color",
      "Tipo",
      "Tamaño Conjunto",
      "Costo Base",
      "Costo Concentrados",
      "Costo Parte B",
      "Costo Total",
      "Costo/L",
      "Contribución",
      "Precio Sugerido/L",
      "Precio Sugerido/Conjunto",
      "ICD %",
      "Precio ICD/L",
      "Precio ICD/Conjunto",
      "Moneda",
      "Fecha de Cálculo",
    ];
    const lines = [header.join(",")];
    for (const c of calcs) {
      lines.push(
        [
          c.product.name,
          c.product.code,
          c.color.name ?? "",
          c.color.code,
          c.product.kind,
          `${c.formula.commercialVolume.toString()} ${c.formula.commercialVolumeUnit}`,
          fmtTotal(c.baseCost),
          fmtTotal(c.concentrateCost),
          fmtTotal(c.partBCost),
          fmtTotal(c.totalCostPerSet),
          fmtUnitCost(c.costPerLiter),
          fmtPct(c.contributionPct),
          fmtUnitCost(c.sellingPricePerLiter),
          fmtTotal(c.sellingPricePerSet),
          fmtPct(c.icdPct),
          fmtUnitCost(c.icdSellingPricePerLiter),
          fmtTotal(c.icdSellingPricePerSet),
          c.currency,
          c.createdAt.toISOString(),
        ]
          .map((v) => `"${String(v).replace(/"/g, '""')}"`)
          .join(",")
      );
    }
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="lista-de-costos-${Date.now()}.csv"`);
    res.send(lines.join("\n"));
  })
);
