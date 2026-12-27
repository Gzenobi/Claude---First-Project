---
tags: [chromascan, indice]
---
# Chromascan — Cálculo de costo

App para calcular el costo de pinturas buscando por **marca + color**.

- Arquitectura: [[Arquitectura.canvas|mapa de arquitectura]]

## Pendientes
![[Pendientes.base#Tablero]]

## Operación
- [[Checklist deploy y backups]] — antes y después de cada deploy, backups y qué hacer si algo se cae

## Decisiones
- **Infraestructura:** [[Base de datos en Supabase]] · [[RLS en Supabase]]
- **Importación y exportación:** [[Importación de fórmulas y costos]] · [[Planilla Excel de Lista de Costos]]
- **Diseño:** [[Identidad Taller Claro]] (vigente) · [[Identidad Hull & Oxide]] (reemplazada)
- **Costeo y precios:** [[Precio ICD intercompany Sea Stores]]
- **Datos:** [[Reglas de fusión de productos]]
- **Forma de trabajo:** [[Flujo de trabajo con la bóveda]] · [[Verificar con build antes de pushear]]
- **Skills del proyecto:** [[Skill Ponytail]] · [[Skill Canvas Design]] · [[Skill Hallmark]] · [[Skills de Emil Kowalski]] · [[Skill Project Blueprint]] · [[Skills Superpowers]] · [[Plugin EGM]] · [[Skills duplicadas con plugins]]

> [!warning] Push y redeploy
> Cada push a `main` redeploya en Render. Los cambios solo en `docs/` Claude los sube directo; todo lo demás pide confirmación.
