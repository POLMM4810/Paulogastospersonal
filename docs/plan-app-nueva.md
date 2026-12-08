# Plan: app nueva de gastos (experimento aparte)

**Regla de oro:** la app actual no se toca. La nueva vive en `/nueva/` (Paulo y Casa), en **modo prueba**: lee los datos reales y nunca escribe en la nube. Prompt de diseño: `prompt-rediseno-gastos.md`.

| Paso | Qué se hace | Qué pones tú | PR |
|---|---|---|---|
| 0. Preparación | Repaso de seguridad con la guía «23 formas de hackear la app…» e ideas de las 2 imágenes «Gastos» | Mandar el PDF y las 2 imágenes al empezar | — |
| 1. F1 Base y añadir gasto | Crear `nueva/`, modo prueba, estilos base y la ventana grande ➕ de 2 pasos | Mirar las capturas, unir la PR y probarla en el móvil | 2 (Paulo + Casa) |
| 2. F2 Inicio | Inicio con 3 bloques; el ritmo y el 50/30/20 pasan a Ahorro | Igual | 2 |
| 3. F3 Gastos y Gráficas | Resumen arriba, detalle debajo, más espacio | Igual | 2 |
| 4. F4 Ahorro y Más | Más en dos secciones: «Uso diario» y «Ajustes y avanzado» | Igual | 2 |
| 5. F5 Recibos anuales (A) | Lista de recibos y aviso 7 días antes | 2–3 recibos reales (concepto, importe, mes) | 2 |
| 6. F6 Huchas (B) | Metas de ahorro con barra, dentro de Ahorro | Una o dos metas reales | 2 |
| 7. Paso a definitiva | Etiqueta de respaldo, activar el guardado y que la nueva sustituya a la antigua | Decir «me la quedo» | 2 |
| 8. Logo (opcional) | Logo nuevo | Decidir si lo quieres | 2 |

**En total:** 7 pasos, más el paso 0 de preparación y el 8 opcional. Unas 14 PR, todas las une Paulo.

**Cada paso se da por terminado con:** 0 errores, Test QA 31/31 y 30/30, `/security-review`, capturas de antes y después y la versión subida.

**Ritmo recomendado:** un paso por chat. Abrir un chat nuevo en cada paso con el resumen de abajo, actualizado.

## Resumen para pegar en un chat nuevo (Claude Code)

> Apps de gastos (skill gastos-apps v4.9). Repos POLMM4810/Paulogastospersonal y POLMM4810/casa-pm. Estado a 09/12/2026: versión 202612090900 en las dos; Test QA 31/31 y 30/30; etiqueta `respaldo-2026-12-09` creada en los dos repos (d3b42be / 623175a).
> Proyecto nuevo: **app nueva de gastos como experimento aparte** en `nueva/index.html` de cada repo (URL …/nueva). Modo prueba: lee Firebase real y NUNCA escribe (fbWrite desactivado, franja «Modo prueba»). Claves de localStorage propias (`ppn3`/`cpmn3`), con PIN e inicio de sesión propios. La app actual no se toca.
> Fases: 0 Preparación (seguridad «23 formas de hackear» + 2 imágenes «Gastos», te los adjunto) · F1 base + ventana ➕ de 2 pasos · F2 Inicio (3 bloques) · F3 Gastos/Gráficas · F4 Ahorro/Más · F5 Recibos anuales · F6 Huchas · 7 Paso a definitiva · 8 Logo opcional.
> Directrices de diseño: las del prompt `prompt-rediseno-gastos.md` (te lo pego). Sin CDN, letra del sistema, tabular-nums, sin mayúsculas forzadas, iconos SVG sin emojis, 44 px táctil, 13 px mínimo.
> Hoy toca: **paso 0 y F1**, empezando por Paulo Personal. Rama `claude/...`, pruebas, `/security-review`, capturas de antes/después y PR por REST; yo la uno.
