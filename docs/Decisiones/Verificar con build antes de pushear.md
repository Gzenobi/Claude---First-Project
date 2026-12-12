---
tags: [decision, flujo-de-trabajo]
fecha: 2026-12-04
estado: vigente
---
# Verificar con build antes de pushear

Antes de subir código, Claude verifica con `npm run build` en cliente y servidor, no con `tsc --noEmit`.

> [!danger] Qué pasó
> `tsc --noEmit` no detectó una variable sin usar en el cliente. Esa variable rompió el build en Render y **bloqueó 3 deploys durante más de un día** sin que nadie lo notara: cada cambio parecía listo, pero nunca llegaba a producción.

> [!tip] Señal de alarma
> Si algo "sigue sin funcionar" después de varios deploys, revisar el log de build en Render (pestaña Events → la fila del commit) antes de buscar el error en el código.

Relacionado: [[Flujo de trabajo con la bóveda]]
