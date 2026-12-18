---
tags: [pendiente]
estado: Por decidir
prioridad: alta
creado: 2026-12-18
---
# Definir backups de la base

Hoy la base de producción (Supabase, plan gratuito) **no tiene ningún respaldo**. El `README.md` dice "sin backups automáticos — decisión explícita del negocio", pero esa decisión es anterior a la pérdida total de datos del 2026-10-29 en Render.

Preguntas para decidir:

1. ¿Se mantiene "sin backups" o se agrega algún respaldo?
2. **RPO**: ¿cuántos días de trabajo se pueden perder como máximo?
3. **RTO**: ¿cuánto tiempo puede estar caída la app?
4. Opción de respaldo:
   - **Manual** (ya disponible): exportar la Lista de Costos a Excel y guardar los archivos de importación en Drive/OneDrive.
   - **Automático gratis**: un job programado (ej. GitHub Actions semanal) que haga `pg_dump` por el Session pooler y guarde el archivo fuera de Supabase. Requiere guardar la `DATABASE_URL` como secreto de GitHub.
   - **Pago**: plan Pro de Supabase (backups diarios incluidos).

Ver [[Checklist deploy y backups]] §3.
