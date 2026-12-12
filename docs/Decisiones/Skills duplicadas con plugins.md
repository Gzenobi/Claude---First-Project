---
tags: [decision, herramientas]
fecha: 2026-12-12
estado: vigente
---
# Skills duplicadas con plugins

Se borraron del repo 30 skills que eran copias de plugins sincronizados de la cuenta de Claude: todo el paquete de video (`hyperframes*`, `slideshow`, `motion-graphics`, etc.), `figma`, `frontend-design`, `find-skills` y `ui-ux-pro-max`.

- **Motivo:** aparecían dos veces en el listado de skills de cada sesión, que por eso se truncaba. Se comparó cada una contra su plugin: 28 eran idénticas y 2 diferían solo en archivos de prueba.
- Los plugins sincronizados las siguen ofreciendo en cada sesión: no se perdió ninguna.
- **Se quedaron en el repo** `apple-design` y `pick-ui-library`: tienen texto distinto al del plugin porque vienen del paquete de [[Skills de Emil Kowalski]]. También `hyperframes-audio` y `pptx`, que no tienen plugin equivalente.
- **Regla:** no volver a copiar al repo una skill que ya provee un plugin sincronizado de la cuenta.
