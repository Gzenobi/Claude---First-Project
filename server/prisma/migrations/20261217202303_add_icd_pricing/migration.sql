-- AlterTable
ALTER TABLE "Calculation" ADD COLUMN     "icdPct" DECIMAL(65,30) NOT NULL DEFAULT 0.15,
ADD COLUMN     "icdSellingPricePerLiter" DECIMAL(65,30),
ADD COLUMN     "icdSellingPricePerSet" DECIMAL(65,30);

-- Backfill de filas existentes (creadas antes de este feature, que no
-- declaró un default seguro de "required without default"): markup del 15%
-- sobre el costo ya calculado, igual que el default de icdPct de arriba.
UPDATE "Calculation" SET
  "icdSellingPricePerSet" = "totalCostPerSet" * 1.15,
  "icdSellingPricePerLiter" = CASE WHEN "costPerLiter" IS NOT NULL THEN "costPerLiter" * 1.15 ELSE NULL END
WHERE "icdSellingPricePerSet" IS NULL;

ALTER TABLE "Calculation" ALTER COLUMN "icdSellingPricePerSet" SET NOT NULL;

-- AlterTable
ALTER TABLE "Setting" ADD COLUMN     "defaultIcdPct" DECIMAL(65,30) NOT NULL DEFAULT 0.15;
