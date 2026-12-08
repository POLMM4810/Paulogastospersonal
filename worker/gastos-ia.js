// ════════════════════════════════════════════════════════════════════════════
//  gastos-ia · Cloudflare Worker (plan gratis) para Paulo Personal y Casa P&M
//  - Guarda la clave de Gemini como SECRETO (GEMINI_API_KEY). Nunca va en el HTML.
//  - Solo atiende a https://polmm4810.github.io y a usuarios con sesión de Firebase
//    (Paulo o Miriam): comprueba la firma del token de Google en cada petición.
//  - POST /advice  → consejos del mes (texto)
//  - POST /ticket  → lee una foto de ticket: importe, fecha, comercio, categoría
//  - POST /extracto → lee un extracto del banco (PDF o captura): lista de cargos
//  - GET  /ping    → comprueba la conexión (no gasta cuota de Gemini)
// ════════════════════════════════════════════════════════════════════════════

const ORIGEN = "https://polmm4810.github.io";
const PROYECTO = "casa-pm";                       // proyecto de Firebase
const UIDS = [                                    // Paulo, Miriam
  "frXSkMGy7ISsqgiOOhVAeXss0eC2",
  "uLez9zawe0Ux5LoOT8Lagcv43Us2",
];
const MODELOS = ["gemini-flash-lite-latest", "gemini-2.5-flash-lite"]; // se prueba en orden
const MAX_BYTES = 4500000;                        // 4,5 MB por petición (PDF de 3 MB en base64)
const MAX_DIA = 200;                              // peticiones por persona y día (por servidor)
const JWK_URL = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";

let JWKS = null, JWKS_T = 0;
const CUENTA = new Map();                         // uid|día → nº de peticiones

export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "";
    if (origin !== ORIGEN) return json({ error: "Origen no permitido" }, 403, "");
    if (req.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: {
        "Access-Control-Allow-Origin": ORIGEN,
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
        "Access-Control-Max-Age": "86400", "Vary": "Origin" } });
    }
    const ruta = new URL(req.url).pathname.replace(/\/+$/, "") || "/";
    try {
      const tok = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
      const uid = await verificar(tok);
      if (!limite(uid)) return json({ error: "Límite diario alcanzado. Prueba mañana." }, 429);
      if (ruta === "/ping" && req.method === "GET") {
        return json({ ok: true, clave: !!env.GEMINI_API_KEY, modelo: modelos(env)[0] });
      }
      if (req.method !== "POST") return json({ error: "Ruta no encontrada" }, 404);
      const largo = Number(req.headers.get("Content-Length") || 0);
      if (largo > MAX_BYTES) return json({ error: "Archivo demasiado grande" }, 413);
      const txt = await req.text();
      if (txt.length > MAX_BYTES) return json({ error: "Archivo demasiado grande" }, 413);
      let body; try { body = JSON.parse(txt); } catch (e) { return json({ error: "Datos no válidos" }, 400); }
      if (!env.GEMINI_API_KEY) return json({ error: "Falta el secreto GEMINI_API_KEY en el Worker" }, 500);
      if (ruta === "/advice") return json(await consejo(body, env));
      if (ruta === "/ticket") return json(await ticket(body, env));
      if (ruta === "/extracto") return json(await extracto(body, env));
      return json({ error: "Ruta no encontrada" }, 404);
    } catch (e) {
      const m = String(e && e.message || e);
      const st = /^AUTH/.test(m) ? 401 : /^GEMINI_429/.test(m) ? 429 : 502;
      const es = st === 401 ? "Sesión no válida: vuelve a entrar en la app"
        : st === 429 ? "Gemini está al límite gratis. Prueba en un rato."
        : "La IA no ha respondido (" + m.slice(0, 80) + ")";
      return json({ error: es }, st);
    }
  },
};

function json(o, st = 200, origen = ORIGEN) {
  const h = { "Content-Type": "application/json; charset=utf-8", "Vary": "Origin" };
  if (origen) h["Access-Control-Allow-Origin"] = origen;
  return new Response(JSON.stringify(o), { status: st, headers: h });
}

function limite(uid) {
  const k = uid + "|" + new Date().toISOString().slice(0, 10);
  const n = (CUENTA.get(k) || 0) + 1;
  if (CUENTA.size > 500) CUENTA.clear();
  CUENTA.set(k, n);
  return n <= MAX_DIA;
}

// ── Token de Firebase: firma RS256 de Google + proyecto + caducidad + usuario ──
function b64u(s) {
  s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "=";
  const b = atob(s), u = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
  return u;
}
async function claves(forzar) {
  if (!forzar && JWKS && Date.now() - JWKS_T < 3600000) return JWKS;
  const r = await fetch(JWK_URL);
  if (!r.ok) throw new Error("AUTH claves " + r.status);
  JWKS = (await r.json()).keys || []; JWKS_T = Date.now();
  return JWKS;
}
async function verificar(tok) {
  const p = (tok || "").split(".");
  if (p.length !== 3) throw new Error("AUTH sin token");
  const dec = (x) => JSON.parse(new TextDecoder().decode(b64u(x)));
  const cab = dec(p[0]), dat = dec(p[1]);
  if (cab.alg !== "RS256") throw new Error("AUTH alg");
  let k = (await claves()).find((x) => x.kid === cab.kid);
  if (!k) k = (await claves(true)).find((x) => x.kid === cab.kid);
  if (!k) throw new Error("AUTH kid");
  const key = await crypto.subtle.importKey("jwk", { kty: k.kty, n: k.n, e: k.e, alg: "RS256", ext: true },
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64u(p[2]),
    new TextEncoder().encode(p[0] + "." + p[1]));
  const ahora = Date.now() / 1000;
  if (!ok) throw new Error("AUTH firma");
  if (dat.aud !== PROYECTO || dat.iss !== "https://securetoken.google.com/" + PROYECTO) throw new Error("AUTH proyecto");
  if (!(dat.exp > ahora) || !(dat.iat < ahora + 300)) throw new Error("AUTH caducado");
  if (!UIDS.includes(dat.sub)) throw new Error("AUTH usuario");
  return dat.sub;
}

// ── Gemini ──────────────────────────────────────────────────────────────────
function modelos(env) { return env.GEMINI_MODEL ? [env.GEMINI_MODEL].concat(MODELOS) : MODELOS; }
async function gemini(env, partes, config, sistema) {
  let ultimo = "";
  for (const m of modelos(env)) {
    const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + m + ":generateContent", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
      body: JSON.stringify({
        systemInstruction: sistema ? { parts: [{ text: sistema }] } : undefined,
        contents: [{ role: "user", parts: partes }],
        generationConfig: config,
      }),
    });
    if (r.status === 404) { ultimo = "modelo " + m + " no existe"; continue; }
    if (r.status === 429) throw new Error("GEMINI_429");
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error("Gemini " + r.status + " " + ((j.error && j.error.message) || ""));
    const t = (((j.candidates || [])[0] || {}).content || {}).parts || [];
    const texto = t.map((x) => x.text || "").join("").trim();
    if (!texto) throw new Error("respuesta vacía");
    return { texto, modelo: m };
  }
  throw new Error(ultimo || "sin modelo");
}

const num = (v) => (typeof v === "number" && isFinite(v) ? Math.round(v * 100) / 100 : 0);
const txt = (v, n = 40) => String(v == null ? "" : v).replace(/[\r\n\t]+/g, " ").slice(0, n);
const eur = (v) => num(v).toFixed(2).replace(".", ",") + " €";

// ── /advice ─────────────────────────────────────────────────────────────────
async function consejo(b, env) {
  const r = b && b.resumen || {};
  const app = b && b.app === "casa" ? "casa" : "paulo";
  const lista = (a) => (Array.isArray(a) ? a.slice(0, 25) : [])
    .map((c) => "- " + txt(c.label) + ": " + eur(c.amt) + (num(c.prev) ? " (mes anterior " + eur(c.prev) + ")" : "")
      + (num(c.lim) ? " · límite " + eur(c.lim) : "")).join("\n");
  const datos = [
    "MES: " + txt(r.mes, 30) + " · día " + num(r.dia) + " de " + num(r.diasMes) + (r.cerrado ? " (mes cerrado)" : ""),
    "TOTAL GASTADO: " + eur(r.total) + " · MES ANTERIOR COMPLETO: " + eur(r.prevTotal),
    app === "paulo" ? "INGRESOS DEL MES: " + eur(r.ingresos) : "PAGA PAULO: " + eur(r.paulo) + " · PAGA MIRIAM: " + eur(r.miriam) + " · ABUELO: " + eur(r.abuelo),
    "GASTOS FIJOS DEL MES (ya incluidos): " + eur(r.fijos),
    "PREDICCIÓN DE CIERRE (calculada por la app: lo gastado + lo que queda al ritmo del mes mezclado con la media de 3 meses): " + eur(r.prediccion),
    "RITMO VARIABLE: " + eur(r.ritmo) + " al día",
    app === "paulo" ? "APUESTAS (neto del mes, + = ganado): " + eur(r.apuestas) : "",
    "POR CATEGORÍA:", lista(r.cats),
  ].filter(Boolean).join("\n");
  const quien = app === "casa"
    ? "Son los gastos de la casa de Paulo y Miriam en Vigo, con su hija Vera. Los gastos se reparten a medias entre Paulo y Miriam; lo que paga el abuelo no se reparte."
    : "Son los gastos personales de Paulo (Vigo). Ingresos: nómina unos 2.150 € + renta de un piso 700 €. Tiene hipoteca y préstamos (fijos altos). La inversión cuenta como gasto del mes pero es ahorro.";
  const sistema = "Eres un asesor de finanzas personales en España. Directo y concreto, sin frases genéricas. "
    + "Usa SOLO los números que te doy; no inventes cifras. Escribe en español, sin markdown (sin asteriscos ni #). Máximo 220 palabras.";
  const pide = quien + "\n\n" + datos + "\n\nResponde exactamente con estos 4 apartados, cada uno empezando en línea nueva con su número y título en mayúsculas:\n"
    + "1. DIAGNÓSTICO (2 líneas)\n2. DÓNDE RECORTAR (2-3 categorías con una acción concreta y cuánto se ahorra)\n"
    + "3. COMPARACIÓN CON EL MES ANTERIOR (qué sube y qué baja, con cifras)\n4. PREDICCIÓN DE CIERRE (usa la predicción calculada y di si se cumple el presupuesto)";
  const g = await gemini(env, [{ text: pide }], { temperature: 0.4, maxOutputTokens: 700 }, sistema);
  return { texto: g.texto.replace(/[*#]+/g, "").slice(0, 4000), modelo: g.modelo };
}

// ── /ticket ─────────────────────────────────────────────────────────────────
async function ticket(b, env) {
  const img = String(b && b.image || "");
  const mime = /^image\/(jpeg|png|webp|heic|heif)$/.test(b && b.mime) ? b.mime : "image/jpeg";
  if (img.length < 100 || !/^[A-Za-z0-9+/=]+$/.test(img.slice(0, 200))) throw new Error("foto no válida");
  const cats = (Array.isArray(b.cats) ? b.cats : []).slice(0, 30)
    .map((c) => ({ id: txt(c.id, 30), label: txt(c.label, 30) })).filter((c) => c.id);
  const hoy = /^\d{4}-\d{2}-\d{2}$/.test(b.hoy) ? b.hoy : new Date().toISOString().slice(0, 10);
  const pide = "Lee este ticket o factura de España. Devuelve el IMPORTE TOTAL pagado (con IVA, en euros), "
    + "la fecha del ticket (AAAA-MM-DD; si no se ve, usa " + hoy + "), el nombre corto del comercio "
    + "y la categoría que mejor encaja de esta lista (usa el id exacto):\n"
    + cats.map((c) => c.id + " = " + c.label).join("\n")
    + "\nSi no es un ticket o no se lee el total, pon importe 0.";
  const g = await gemini(env, [{ inline_data: { mime_type: mime, data: img } }, { text: pide }], {
    temperature: 0, maxOutputTokens: 200, responseMimeType: "application/json",
    responseSchema: { type: "OBJECT", properties: {
      importe: { type: "NUMBER" }, fecha: { type: "STRING" }, comercio: { type: "STRING" }, categoria: { type: "STRING" } },
      required: ["importe", "fecha", "comercio", "categoria"] },
  });
  let o; try { o = JSON.parse(g.texto); } catch (e) { throw new Error("respuesta no legible"); }
  const imp = num(Number(o.importe));
  return {
    importe: imp > 0 && imp < 100000 ? imp : 0,
    fecha: /^\d{4}-\d{2}-\d{2}$/.test(o.fecha) ? o.fecha : hoy,
    comercio: txt(o.comercio, 40).trim(),
    categoria: cats.some((c) => c.id === o.categoria) ? o.categoria : "",
    modelo: g.modelo,
  };
}

// ── /extracto ───────────────────────────────────────────────────────────────
async function extracto(b, env) {
  const data = String(b && b.data || "");
  const mime = /^(application\/pdf|image\/(jpeg|png|webp))$/.test(b && b.mime) ? b.mime : "";
  if (!mime) throw new Error("archivo no válido (PDF o foto)");
  if (data.length < 100 || !/^[A-Za-z0-9+/=]+$/.test(data.slice(0, 200))) throw new Error("archivo no válido");
  const cats = (Array.isArray(b.cats) ? b.cats : []).slice(0, 30)
    .map((c) => ({ id: txt(c.id, 30), label: txt(c.label, 30) })).filter((c) => c.id);
  const hoy = /^\d{4}-\d{2}-\d{2}$/.test(b.hoy) ? b.hoy : new Date().toISOString().slice(0, 10);
  const pide = "Es un extracto o lista de movimientos de una cuenta o tarjeta de un banco de España. "
    + "Devuelve SOLO los CARGOS (dinero que sale: compras, recibos, transferencias enviadas, comisiones). "
    + "Ignora los abonos (nómina, ingresos, devoluciones recibidas), los saldos y los totales. "
    + "Para cada cargo: fecha de la operación (AAAA-MM-DD; si no aparece el año, dedúcelo del extracto o usa el de " + hoy + "), "
    + "concepto corto y claro (comercio o destinatario, máximo 40 letras, sin números de tarjeta ni referencias), "
    + "importe en euros como número POSITIVO y la categoría que mejor encaja de esta lista (usa el id exacto):\n"
    + cats.map((c) => c.id + " = " + c.label).join("\n")
    + "\nSi no es un extracto bancario, devuelve la lista vacía.";
  const g = await gemini(env, [{ inline_data: { mime_type: mime, data } }, { text: pide }], {
    temperature: 0, maxOutputTokens: 8192, responseMimeType: "application/json",
    responseSchema: { type: "OBJECT", properties: { movimientos: { type: "ARRAY", items: { type: "OBJECT", properties: {
      fecha: { type: "STRING" }, concepto: { type: "STRING" }, importe: { type: "NUMBER" }, categoria: { type: "STRING" } },
      required: ["fecha", "concepto", "importe", "categoria"] } } }, required: ["movimientos"] },
  });
  let o; try { o = JSON.parse(g.texto); } catch (e) { throw new Error("respuesta no legible (¿extracto muy largo?)"); }
  const movimientos = (Array.isArray(o.movimientos) ? o.movimientos : []).slice(0, 300).map((m) => {
    const imp = num(Math.abs(Number(m.importe)));
    return {
      fecha: /^\d{4}-\d{2}-\d{2}$/.test(m.fecha) ? m.fecha : "",
      concepto: txt(m.concepto, 40).trim(),
      importe: imp > 0 && imp < 100000 ? imp : 0,
      categoria: cats.some((c) => c.id === m.categoria) ? m.categoria : "",
    };
  }).filter((m) => m.importe > 0);
  return { movimientos, modelo: g.modelo };
}
