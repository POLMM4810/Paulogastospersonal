# Prompt: rediseño de las apps de gastos (versión final)

Rediseña la interfaz de mis dos apps de gastos para que sean más sencillas, visuales y fáciles de usar en el móvil, con un acabado sobrio y profesional (referencia: Revolut, Mercury y Stripe en modo oscuro). Sigue la skill gastos-apps (Regla nº 1, reglas de Safari iOS, proceso obligatorio). La lógica no se toca: cálculos, Firebase, Auth, merge3, copias, Excel, IA, autoactualización y Test QA siguen igual.

## Alcance
- Las dos apps con el mismo sistema de diseño: POLMM4810/Paulogastospersonal y POLMM4810/casa-pm.
- Lo que cambia es el aspecto y el orden de las cosas. No se quita ninguna función: lo que sale de Inicio pasa a otra pantalla.

## Sistema de diseño
- Fondo #0B0F17, superficies #11161F y #161C28, bordes de 1 px rgba(255,255,255,.07). Sin degradados chillones.
- Un solo color de acento sobrio (azul cobalto). Verde suave = bien, ámbar = aviso (80 %), rojo contenido = exceso.
- Letra del sistema (-apple-system, que en el iPhone es San Francisco). **Nada de CDN**: ni Google Fonts ni librerías de iconos externas.
- `font-variant-numeric: tabular-nums` en todos los importes, porcentajes, fechas y métricas.
- **Texto normal, sin mayúsculas forzadas** y sin letras muy espaciadas. Las mayúsculas solo en etiquetas muy cortas, si acaso.
- Sin emojis en la interfaz (alertas, estados, botones, categorías): iconos SVG de línea de 1,5–1,75 px dentro del HTML (estilo Lucide), ampliando `CAT_ICONS`.
- Mínimos: letra de 13 px, botones y zonas táctiles de 44 px, contraste AA, sin desplazamiento lateral a 390 px de ancho.

## Pantallas
1. **Añadir gasto (lo más importante)**: botón ➕ grande abajo en el centro. Abre una ventana a pantalla completa en 2 pasos:
   ① importe con un teclado numérico grande propio (sin abrir el teclado del iPhone);
   ② categoría con iconos grandes (cuadrícula 3×4), concepto opcional y, en Casa, quién paga (recuerda el último).
   Guardar con un toque, confirmación discreta y opción de deshacer. Se mantienen el dictado, las reglas de categoría, el ticket con IA y la barra rápida actual (o su equivalente).
2. **Inicio**: 3 bloques como máximo:
   - el total del mes con su barra;
   - una frase de estado («Vas bien, te quedan 1.187 €»), que al tocarla abre el detalle;
   - las categorías en tarjetas compactas (icono, nombre e importe; la barra solo si pasa del 80 %).
   El ritmo del mes y el 50/30/20 pasan a Ahorro. El aviso del Excel queda como una línea pequeña y descartable. En Casa, el saldo entre los dos va en una sola línea.
3. **Gastos / Gráficas / Ahorro**: el resumen arriba y el detalle debajo, más espacio interior y entre tarjetas, y textos de una línea.
4. **Más**: dos secciones. «Uso diario» (Patrimonio, FinanP, Excel, Extracto, Reglas) y «Ajustes y avanzado» (IA, Copia de seguridad, Cuenta, Test QA).
5. **Cabecera**: compacta, con la marca discreta y el mes. Los avisos (toasts) no deben tapar la cabecera.
6. **Logo**: se mantiene el actual. Proponme un logo nuevo solo al final y como opcional, porque cambiar el icono obliga a volver a añadir la app a la pantalla de inicio.

## Cómo trabajar
- **Por fases, con una rama y una PR por fase y app** (`claude/diseno-fase-N`):
  F1 estilos base y ventana de añadir gasto · F2 Inicio · F3 Gastos y Gráficas · F4 Ahorro y Más · F5 recibos anuales (idea A) · F6 huchas de ahorro (idea B).
- Antes de programar cada fase, dame un plan breve (qué cambia y qué se mueve de sitio). Programa solo cuando yo diga OK.
- Cambios con `str_replace` y comprobación de que el texto aparece una sola vez. No reescribas el archivo entero.

## Cuándo está terminada cada fase
- JS válido, todas las funciones clave definidas una sola vez y `fetch(FB` = 0.
- Playwright a 390×844 con Firebase simulado: 0 errores de página.
- Test QA 31/31 (Paulo) y 30/30 (Casa). Si una prueba compara textos que han cambiado (por ejemplo, las mayúsculas), se adapta, **nunca se borra**.
- Capturas de antes y después de cada pantalla tocada.
- `<meta name="version">` subido (o los móviles no se actualizan).
- PR por REST con un resumen de qué se ha movido de sitio. La uno yo.
