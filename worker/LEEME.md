# Worker «gastos-ia» — cómo crearlo (gratis, una sola vez)

El Worker guarda la clave de Gemini y es el único que habla con Google.
Las apps solo saben su dirección (no es secreta). Sirve para las dos apps.

## 1. Clave de Gemini (2 min)
1. Entra en https://aistudio.google.com con tu cuenta de Google.
2. Botón **Get API key** → **Create API key** → copia la clave (empieza por `AIza…`).
3. No la pegues en ningún chat ni en las apps. Solo va en el paso 3.

## 2. Crear el Worker (5 min, móvil o PC)
1. Entra en https://dash.cloudflare.com y crea una cuenta gratis (solo correo y contraseña).
2. Menú **Workers & Pages** (en algunos menús, **Compute → Workers**) → **Create** → **Start with Hello World**.
3. Nombre: `gastos-ia` → **Deploy**.
4. Botón **Edit code**. Borra todo lo que hay.
5. Abre `worker/gastos-ia.js` de este repo (botón **Raw**), selecciona todo, copia y pégalo en el editor.
6. **Deploy** (arriba a la derecha).

## 3. Guardar la clave como secreto
1. En el Worker: **Settings → Variables and Secrets → Add**.
2. Tipo **Secret** · Nombre `GEMINI_API_KEY` · Valor: la clave del paso 1.
3. **Deploy** / **Save**.

## 4. Conectar las apps
1. Copia la dirección del Worker (pone algo como `https://gastos-ia.TU-USUARIO.workers.dev`).
2. En la app: **Más → Gestionar → Inteligencia artificial** → pega → **Guardar y probar**.
3. Debe salir **✅ Conectado**. Se hace una vez por móvil (vale para las dos apps).

## Actualizar el Worker (cuando cambie `gastos-ia.js`)
1. Cloudflare → Workers & Pages → `gastos-ia` → **Edit code**.
2. Borra todo, pega el `worker/gastos-ia.js` nuevo (botón **Raw** en GitHub) → **Deploy**.
3. La clave (secreto) y la dirección no cambian.

## Si algo falla
| Mensaje en la app | Qué hacer |
|---|---|
| ⚠️ falta el secreto GEMINI_API_KEY | Repite el paso 3 |
| ❌ sesión no válida | Cierra sesión en la app y vuelve a entrar |
| ❌ sin conexión con la IA | Revisa la dirección copiada (https://…workers.dev) |
| ❌ … ruta no encontrada (al leer un extracto) | El Worker es antiguo: haz «Actualizar el Worker» |
| Gemini está al límite gratis | Espera unos minutos o al día siguiente |

Si el Worker falla, las apps siguen funcionando: el Asesor muestra el análisis local y el ticket se escribe a mano.

## Seguridad
- Solo acepta peticiones desde `https://polmm4810.github.io` **y** con sesión de Firebase de Paulo o Miriam (comprueba la firma del token de Google en cada petición).
- La clave de Gemini nunca sale del Worker.
- Límites: 4,5 MB por petición (PDF de hasta 3 MB), 200 peticiones por persona y día.
- Plan gratis de Gemini: Google puede usar lo que envías para mejorar sus productos. Si no quieres, activa la facturación en AI Studio (de pago).
