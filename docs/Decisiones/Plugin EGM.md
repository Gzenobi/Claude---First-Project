---
tags: [decision, herramientas]
fecha: 2026-12-27
estado: vigente
---
# Plugin EGM

Se agregó al proyecto **EGM (Elephant-Goldfish Model)** ([google/elephant-goldfish-model](https://github.com/google/elephant-goldfish-model), Apache-2.0): ayuda a escribir documentos de diseño antes de programar y los revisa con agentes que no vieron la conversación, para encontrar lo que falta o no se entiende.

- Es un **plugin** declarado en `.claude/settings.json`, no una skill copiada como [[Skills Superpowers]]. Se usa **solo a pedido**.
- **Punto de entrada:** `/egm:egm`
- **Flujo completo:** `/egm:egm-brainstorm` → `/egm:egm-draft` → `/egm:egm-review`
- **Cambios chicos:** `/egm:egm-lite`
- **Documentos contra código:** `/egm:egm-drift-report`
- Los borradores e informes van a `.egm/` (ignorada por git). Si alguno vale la pena, se pasa a una nota.

> [!warning] A tener en cuenta
> - Las revisiones lanzan varios agentes: gastan bastante más que una consulta normal.
> - No correr `egm-bootstrap` sobre `docs/`: crea un `README.md` por carpeta y ensucia la bóveda.

Relacionado: [[Flujo de trabajo con la bóveda]] · [[Skills duplicadas con plugins]]
