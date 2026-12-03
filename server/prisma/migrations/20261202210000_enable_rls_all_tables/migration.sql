-- Activa Row Level Security en todas las tablas de la app.
-- Sin policies: bloquea todo acceso por la API pública de Supabase (roles
-- anon/authenticated). El backend no se ve afectado: se conecta como el dueño
-- de las tablas (rol `postgres` en Supabase, con BYPASSRLS), que saltea RLS.
-- En producción las primeras 15 ya tenían RLS activo (desde el dashboard) y
-- PendingImportBatch se activó a mano el 2026-12-02; ENABLE es idempotente.
-- Regla: toda migración que cree una tabla nueva activa RLS en esa misma migración.
ALTER TABLE "Calculation" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CalculationItem" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Color" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Component" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ComponentCost" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CostVersion" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Formula" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "FormulaComponent" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ImportBatch" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ImportError" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ImportTemplate" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PendingImportBatch" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Product" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ProductPartB" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Setting" ENABLE ROW LEVEL SECURITY;
