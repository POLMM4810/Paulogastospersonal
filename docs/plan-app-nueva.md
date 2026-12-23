# Plan: app nueva de gastos (experimento aparte)

**Regla de oro:** la app actual no se toca. La nueva vive en `/nueva/` (Paulo y Casa), en **modo prueba**: lee los datos reales y nunca escribe en la nube. Prompt de diseño: `prompt-rediseno-gastos.md`.

| Paso | Qué se hace | Qué pones tú | PR | Estado |
|---|---|---|---|---|
| 0. Preparación | Repaso de seguridad con la guía «23 formas de hackear la app…» e ideas de las 2 imágenes «Gastos» | Mandar el PDF y las 2 imágenes al empezar | — | ✅ |
| 1. F1 Base y añadir gasto | Crear `nueva/`, modo prueba, estilos base y la ventana grande ➕ de 2 pasos | Mirar las capturas, unir la PR y probarla en el móvil | 2 (Paulo + Casa) | ✅ |
| 2. F2 Inicio | Inicio con 3 bloques; el ritmo y el 50/30/20 pasan a Ahorro | Igual | 2 | ✅ |
| 3. F3 Gastos y Gráficas | Resumen arriba, detalle debajo, más espacio | Igual | 2 | ✅ |
| 4. F4 Ahorro y Más | Más en dos secciones: «Uso diario» y «Ajustes y avanzado» | Igual | 2 | ✅ |
| 5. F5 Recibos anuales (A) | Lista de recibos y aviso 7 días antes | 2–3 recibos reales (concepto, importe, mes) | 2 | — |
| 6. F6 Huchas (B) | Metas de ahorro con barra, dentro de Ahorro | Una o dos metas reales | 2 | — |
| 7. Paso a definitiva | Etiqueta de respaldo, activar el guardado y que la nueva sustituya a la antigua | Decir «me la quedo» | 2 | — |
| 8. Logo (opcional) | Logo nuevo | Decidir si lo quieres | 2 | — |

**En total:** 7 pasos, más el paso 0 de preparación y el 8 opcional. Unas 14 PR, todas las une Paulo.

**Cada paso se da por terminado con:** 0 errores, Test QA 31/31 y 30/30, `/security-review`, capturas de antes y después y la versión subida.

**Ritmo recomendado:** un paso por chat. Abrir un chat nuevo en cada paso con el resumen de abajo, actualizado.

## Estado y siguiente paso (lo lee Claude al empezar cada chat)

**Para empezar un chat nuevo de Code basta con pegar:**
> Lee `docs/plan-app-nueva.md` del repo POLMM4810/Paulogastospersonal y sigue con el siguiente paso. Te adjunto mis copias y mi Excel de gastos.

**Estado a 23/12/2026**
- Skill gastos-apps v4.10. Repos POLMM4810/Paulogastospersonal y POLMM4810/casa-pm.
- App actual: versión 202612092345 (no se toca). App nueva (`nueva/index.html`, URL …/nueva): versión 202612101830 en los dos repos. Test QA 31/31 y 30/30. Etiqueta `respaldo-2026-12-09` (d3b42be / 623175a).
- Modo prueba: lee Firebase real y NUNCA escribe (fbWrite desactivado, franja «Modo prueba»). Claves de localStorage propias (`ppn3`/`cpmn3`), con PIN e inicio de sesión propios.
- Hecho: paso 0 · F1 · F2 · F3 · F4 Ahorro y Más (PR #20 Paulo y #15 Casa, 10/12, probada en el iPhone) con la barra inferior de un color por botón (Inicio azul, Gastos ámbar, Gráficas violeta, Ahorro verde, Más turquesa).
- F5 es **Recibos anuales** (el plan antiguo de «Gastos grandes» de otro chat queda descartado).

**Siguiente paso (un chat):**
1. **F5 Recibos anuales**: lista de recibos (concepto, importe, mes, Paulo o Casa), aviso en Inicio 7 días antes del cobro y lo reservado para ellos en Ahorro. Los recibos salen de los datos reales de Paulo, que adjunta al empezar: copia JSON de Paulo Personal y de Casa (Más → Copias → Descargar copia; cubren desde octubre de 2026) y su Excel de gastos de años anteriores (INGRESOS_GASTOS…xlsx). Claude busca los pagos que se repiten una vez al año (IBI, basura, seguros de hogar, alquiler y coche, ITV, aceite y filtros…), propone la lista con el importe del último año y el mes, y Paulo la confirma antes de meterla. Nada inventado. **El repo es público**: ni los archivos de datos ni la lista de recibos con importes van al código. Los recibos se guardan en los datos de Paulo (Firebase, protegido, campo nuevo `recibos` que `merge3` fusiona por `id`); mientras la app nueva esté en modo prueba quedan solo en el móvil y se suben en el paso 7.
2. **Estilo de tarjetas «Con colores»** (elegido el 11/12 en la maqueta https://claude.ai/artifact/KBLTYbnkM9JFrSGKTjEwjA): tarjetas de cristal con borde y halo del color de cada categoría; al tocar, brillo breve (en iPhone hace falta un `touchstart` vacío para que se vea `:active`); la elegida se queda iluminada. En la ventana ➕ (cuadrícula y fila), en la hoja de Gastos y en las tarjetas de Inicio. La barra inferior sigue igual.
3. **Skill gastos-apps v4.11** con lo de F3–F4: cabecera compacta que se oculta al bajar (`#hdr.oculta`), `pctTxt` («<1 %»), `fmtMil` («4,9 mil»), Ahorro con resumen arriba, `MAS_SECC`/`MAS_PAG`/`masPage` (cada apartado de Gestionar con su pantalla), `NAV_COL`/`navCol`, iconos nuevos (excel, extracto, reglas, ia, copia, cuenta, categorias).

**Pendientes aparte:** la foto del ticket falló el 10/12 (parecía la IA saturada): Paulo la prueba en el móvil con tickets reales y, si falla, trae la captura del error. Quedan después F6 Huchas · 7 Paso a definitiva · 8 Logo opcional.

**Cómo se trabaja:** directrices de `docs/prompt-rediseno-gastos.md`. Empezar por Paulo Personal. Pedir permiso de escritura en los dos repos al empezar. Rama `claude/app-nueva-f5`, pruebas (Playwright 390×844, 0 errores, Test QA sin fallos), `/security-review`, capturas de antes y después, versión subida y PR por REST; Paulo la une. Las ramas unidas se borran solas.
