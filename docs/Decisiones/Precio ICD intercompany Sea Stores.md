---
tags: [decision, pricing]
fecha: 2026-12-17
estado: vigente
---
# Precio ICD — venta intercompany Sea Stores

**Decisión**: además del precio sugerido por Contribución (margen), la app ahora calcula un segundo precio de venta para la venta intercompany a **Sea Stores**, llamado **ICD** en toda la pantalla y el Excel exportado.

## Cómo se calcula

- **Contribución** (ya existente) es margen: Precio = Costo / (1 - %).
- **ICD** es markup: Precio = Costo × (1 + %), con **15% por defecto**.

Son fórmulas deliberadamente distintas — un 15% de margen y un 15% de markup dan precios distintos sobre el mismo costo. Los dos conviven en paralelo, uno no reemplaza al otro.

## Dónde aparece

1. **Calcular Color**: una card dedicada (% grande, barra Costo/Markup, precio por litro y por conjunto, con el % editable) al lado del panel de Contribución existente.
2. **Lista de Costos**: columnas ICD %, Precio ICD/L y Precio ICD/Conjunto, editables fila por fila igual que Contribución.
3. **Excel/CSV exportado**: mismas 3 columnas.
4. **Configuración**: el 15% por defecto se puede cambiar ahí, igual que el de Contribución.

> [!note] Un solo botón de "Agregar a Lista"
> No hay un botón separado para el ICD — al agregar un cálculo a la Lista de Costos, se guardan los dos precios (Contribución e ICD) en el mismo registro.
