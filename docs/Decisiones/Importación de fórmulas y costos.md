---
tags: [decision, importacion]
fecha: 2026-12-05
estado: vigente
---
# Importación de fórmulas y costos

Arreglos al importador entre el 2026-12-02 y el 2026-12-05, después de que fallara con lotes reales en producción.

## Qué pasaba
1. **Confirmar no guardaba nada** (2026-12-02): el lote analizado vivía en la memoria del servidor; si Render se dormía entre "Analizar" y "Confirmar", se perdía sin avisar.
2. **Muchas fallas** (2026-12-03): una revisión de código encontró 10 bugs reales (archivos sin datos marcados como "Listo", doble click que duplicaba el lote, errores mudos, etc.).
3. **"Failed to fetch" con ~2800 archivos** (2026-12-03): el análisis se cortaba a mitad de camino y se perdía todo el progreso.
4. **Importación "colgada"** (2026-12-05): con 574 archivos se quedaba en "Importando… (0/29)" y guardaba ~120 fórmulas de ~1100.

## Cómo quedó
- El lote analizado se **guarda en la base** (`PendingImportBatch`), sobrevive a reinicios y se limpia solo a las 48 hs.
- Confirmar está **protegido contra doble click**: un segundo intento no reimporta.
- Los errores **se muestran en pantalla**, y no se puede confirmar si algún archivo falló.
- La app **reintenta sola** los cortes de red (2 veces), y el análisis y la importación **retoman donde quedaron**.
- La causa del "colgado" eran **cientos de consultas a la base por lote**; ahora se escriben en bloque (2 escrituras por lote), con caché de productos, colores y componentes.

> [!tip] Si vuelve a fallar
> Mirar en Supabase si se acumulan lotes `PendingImportBatch` sin confirmar: indica análisis que se cortaron.

Relacionado: [[Base de datos en Supabase]] · [[RLS en Supabase]]
