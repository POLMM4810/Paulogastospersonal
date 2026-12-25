# Plan: app nueva de gastos (experimento aparte)

**Regla de oro:** la app actual no se toca. La nueva vive en `/nueva/` (Paulo y Casa), en **modo prueba**: lee los datos reales y nunca escribe en la nube. Prompt de diseño: `prompt-rediseno-gastos.md`.

| Paso | Qué se hace | Qué pones tú | PR | Estado |
|---|---|---|---|---|
| 0. Preparación | Repaso de seguridad con la guía «23 formas de hackear la app…» e ideas de las 2 imágenes «Gastos» | Mandar el PDF y las 2 imágenes al empezar | — | ✅ |
| 1. F1 Base y añadir gasto | Crear `nueva/`, modo prueba, estilos base y la ventana grande ➕ de 2 pasos | Mirar las capturas, unir la PR y probarla en el móvil | 2 (Paulo + Casa) | ✅ |
| 2. F2 Inicio | Inicio con 3 bloques; el ritmo y el 50/30/20 pasan a Ahorro | Igual | 2 | ✅ |
| 3. F3 Gastos y Gráficas | Resumen arriba, detalle debajo, más espacio | Igual | 2 | ✅ |
| 4. F4 Ahorro y Más | Más en dos secciones: «Uso diario» y «Ajustes y avanzado» | Igual | 2 | ✅ |
| 5. F5 Recibos anuales (A) | Lista de recibos y aviso 7 días antes | 2–3 recibos reales (concepto, importe, mes) | 2 | ✅ |
| 6. F6 Mi objetivo | Cuánto separar cada mes (recibos + objetivo), colchón, sobrante del mes y orden del plan, solo en Paulo Personal | Escribir tus cifras en la app | 1 (Paulo) | ✅ |
| 7. Paso a definitiva | Etiqueta de respaldo, activar el guardado y que la nueva sustituya a la antigua | Decir «me la quedo» | 2 | — |
| 8. Logo (opcional) | Logo nuevo | Decidir si lo quieres | 2 | — |

**En total:** 7 pasos, más el paso 0 de preparación y el 8 opcional. Unas 14 PR, todas las une Paulo.

**Cada paso se da por terminado con:** 0 errores, Test QA 31/31 y 30/30, `/security-review`, capturas de antes y después y la versión subida.

**Ritmo recomendado:** un paso por chat. Abrir un chat nuevo en cada paso con el resumen de abajo, actualizado.

## Estado y siguiente paso (lo lee Claude al empezar cada chat)

**Para empezar un chat nuevo de Code basta con pegar:**
> Lee `docs/plan-app-nueva.md` del repo POLMM4810/Paulogastospersonal y sigue con el siguiente paso. Te adjunto mis copias y mi Excel de gastos.

**Estado a 25/12/2026**
- Repos POLMM4810/Paulogastospersonal y POLMM4810/casa-pm. App nueva (`nueva/index.html`, URL …/nueva): versión 202612250100 en Paulo (F6 + orden del plan); Casa sin cambios. Test QA 39/39 (Paulo) y 31/31 (Casa). Etiqueta `respaldo-2026-12-09` (d3b42be / 623175a).
- Modo prueba: lee Firebase real y NUNCA escribe (fbWrite desactivado, franja «Modo prueba»). Claves de localStorage propias (`ppn3`/`cpmn3`), con PIN e inicio de sesión propios.
- Hecho: paso 0 · F1 · F2 · F3 · F4 · F5 Recibos anuales y tarjetas «Con colores» · **F6 Mi objetivo** (Paulo).
- App actual: el fijo «Seguro piso alquiler» se quita en una PR aparte, porque ese seguro ya va en los recibos anuales de Paulo Personal.

**F5, cómo funciona**
- `doc.recibos` = lista `{id, concepto, importe, prox:"AAAA-MM-DD", cat, persona?}`; `merge3` la fusiona por `id` y entra en las copias. `prox` es el próximo cobro: al marcar «Pagado» se apunta el gasto, se guarda el importe nuevo y `prox` pasa al año siguiente (con «Deshacer»). Si ya había un gasto parecido ese mes, pregunta antes de apuntar otro.
- Más → Recibos (`renderRecibos`) · aviso en Inicio (`rcAvisos`, `RC_AVISO`): 30 días antes en Paulo, 7 en Casa · lo que debería estar apartado, en Ahorro (en Paulo, dentro de «Mi objetivo»; en Casa, `rcAhorroHtml`).
- **El repo es público**: los importes no están en el código. Paulo tiene un archivo privado por app y lo carga en Más → Recibos → «Cargar lista». En modo prueba quedan solo en ese móvil.
- Tarjetas de cristal: clase `.gl` + `glVars(color)`; `.gl.on` = elegida.

**F6, cómo funciona (solo Paulo Personal)**
- Tarjeta «Mi objetivo» arriba en Ahorro (`obHtml`) y línea en Inicio (`obLinea`). Todo se guarda en `carteraData.objetivo`: entra en `merge3` y en las copias, y la app actual lo conserva. **Sin cifras en el código**: Paulo las escribe en la app.
- **Separar** = recibos al mes (los míos + mi mitad de los de Casa, `obRecibos`) + aportación.
- **Recibos de Casa**: se leen de `casapm.json`; mientras no estén en la nube, de la app nueva de Casa en el mismo navegador (`cpmn3`, solo lectura) o de la lista de Casa cargada en Más → Recibos (`casaRec`). En Casa nunca se escribe.
- **Recibo pagado**: «Pagado» lo saca de lo apartado hasta donde llegue (`pag`, `pagCasa`); solo el resto es gasto del mes.
- **Colchón** = dinero en cuentas + fondos elegidos − apartado para recibos − recibos pagados desde el último saldo escrito. «Me deben» no suma; «He cobrado una parte» lo pasa a cuentas.
- **Sobrante** = `meta.ingresos` (la renta ya va dentro) − gasto previsto − recibos al mes. El gasto sale de `XLSX_GASTOS.movimientos` (misma regla que el Excel) y la predicción de `ritmoMes`. Inversiones aparte. Pagos anuales, vacaciones y apuestas cuentan, pero no marcan el ritmo de los días que faltan. Si Casa no se puede leer, no da cifra.
- **Orden del plan** (`obPlan`, cambiado el 25/12/2026): 1) amortizar la hipoteca 2 (mientras quede pendiente en Patrimonio) · 2) llenar el colchón · 3) entrada del piso. Un gasto con «aportación» o «amortización» en el concepto no cuenta como gasto del mes.
- **Partidas que se pasan**: contra la media mensual del año anterior, como el Excel.
- **Ingresos**: un mes nuevo hereda los del anterior (`ingresosPrevio`). Ojo: si el mes se crea antes en la app actual, manda lo que ponga allí.

**Siguiente paso (un chat):**
1. **7. Paso a definitiva**, cuando Paulo diga «me la quedo».

**Para el paso 7 (definitiva), no olvidar:** la app antigua no conoce el campo `recibos` y al guardar sube el documento sin él, así que lo borraría de la nube. Los dos móviles tienen que estar en la versión nueva antes de activar el guardado, o la app antigua debe conservar los campos que no conoce.

**Pendientes aparte:** la foto del ticket falló el 10/12 (parecía la IA saturada): Paulo la prueba en el móvil con tickets reales y, si falla, trae la captura del error. Quedan después 7 Paso a definitiva · 8 Logo opcional.

**Cómo se trabaja:** directrices de `docs/prompt-rediseno-gastos.md`. Empezar por Paulo Personal. Pedir permiso de escritura en los dos repos al empezar. Rama `claude/app-nueva-<paso>`, pruebas (Playwright 390×844, 0 errores, Test QA sin fallos), `/security-review`, capturas de antes y después, versión subida y PR por REST; Paulo la une. Las ramas unidas se borran solas.
