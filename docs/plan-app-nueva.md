# Plan: app nueva de gastos (experimento aparte)

**Regla de oro:** la app actual no se toca. La nueva vive en `/nueva/` (Paulo y Casa), en **modo prueba**: lee los datos reales y nunca escribe en la nube. Prompt de diseño: `prompt-rediseno-gastos.md`.

| Paso | Qué se hace | Qué pones tú | PR | Estado |
|---|---|---|---|---|
| 0. Preparación | Repaso de seguridad con la guía «23 formas de hackear la app…» e ideas de las 2 imágenes «Gastos» | Mandar el PDF y las 2 imágenes al empezar | — | ✅ |
| 1. F1 Base y añadir gasto | Crear `nueva/`, modo prueba, estilos base y la ventana grande ➕ de 2 pasos | Mirar las capturas, unir la PR y probarla en el móvil | 2 (Paulo + Casa) | ✅ |
| 2. F2 Inicio | Inicio con 3 bloques; el ritmo y el 50/30/20 pasan a Ahorro | Igual | 2 | ✅ |
| 3. F3 Gastos y Gráficas | Resumen arriba, detalle debajo, más espacio | Igual | 2 | ✅ |
| 4. F4 Ahorro y Más | Más en dos secciones: «Uso diario» y «Ajustes y avanzado» | Igual | 2 | ⏳ |
| 5. F5 Recibos anuales (A) | Lista de recibos y aviso 7 días antes | 2–3 recibos reales (concepto, importe, mes) | 2 | — |
| 6. F6 Huchas (B) | Metas de ahorro con barra, dentro de Ahorro | Una o dos metas reales | 2 | — |
| 7. Paso a definitiva | Etiqueta de respaldo, activar el guardado y que la nueva sustituya a la antigua | Decir «me la quedo» | 2 | — |
| 8. Logo (opcional) | Logo nuevo | Decidir si lo quieres | 2 | — |

**En total:** 7 pasos, más el paso 0 de preparación y el 8 opcional. Unas 14 PR, todas las une Paulo.

**Cada paso se da por terminado con:** 0 errores, Test QA 31/31 y 30/30, `/security-review`, capturas de antes y después y la versión subida.

**Ritmo recomendado:** un paso por chat. Abrir un chat nuevo en cada paso con el resumen de abajo, actualizado.

## Resumen para pegar en un chat nuevo (Claude Code)

> Apps de gastos (skill gastos-apps v4.10). Repos POLMM4810/Paulogastospersonal y POLMM4810/casa-pm. Estado a 10/12/2026: app actual con versión 202612092345 y app nueva (`/nueva`) con versión 202612101800 en los dos repos (PR de F4 en la rama `claude/app-nueva-f4`). Test QA 31/31 y 30/30. Etiqueta `respaldo-2026-12-09` (d3b42be / 623175a).
> Proyecto: **app nueva de gastos como experimento aparte** en `nueva/index.html` (URL …/nueva). Modo prueba: lee Firebase real y NUNCA escribe (fbWrite desactivado, franja «Modo prueba»). Claves de localStorage propias (`ppn3`/`cpmn3`), con PIN e inicio de sesión propios. La app actual no se toca.
> Hecho: paso 0 · F1 base + ventana ➕ · F2 Inicio (3 bloques; ritmo y 50/30/20 en Ahorro) · F3 Gastos/Gráficas (probada en el iPhone el 10/12) · Foto del ticket desde la cámara (probada) · F4 Ahorro y Más (en PR): cabecera compacta que se oculta al bajar, eje de Evolución en español («4,9 mil») sin etiquetas que se pisen, «<1 %», Ahorro con el resumen arriba y Más en «Uso diario» y «Ajustes y avanzado» (cada apartado de Gestionar con su propia pantalla).
> Quedan: probar F4 en el iPhone · F5 Recibos anuales · F6 Huchas · 7 Paso a definitiva · 8 Logo opcional.
> Directrices de diseño: las de `docs/prompt-rediseno-gastos.md`. Sin CDN, letra del sistema, tabular-nums, sin mayúsculas forzadas, iconos SVG sin emojis, 44 px táctil, 13 px mínimo.
> Hoy toca: **F5 Recibos anuales** (lista de recibos y aviso 7 días antes), empezando por Paulo Personal; te paso 2–3 recibos reales (concepto, importe, mes). Rama `claude/app-nueva-f5`, pruebas, `/security-review`, capturas de antes/después y PR por REST; yo la uno. Pide permiso de escritura en los repos al empezar.
