#!/usr/bin/env node
// SOLO PARA LAS SOLICITUDES ANTIGUAS. Desde 2026-11-18 el formulario ya no escribe en
// Supabase: manda un correo con el .json adjunto, que se pasa al kit con de-correo.mjs.
//
// Baja las solicitudes de auditoría que ha dejado el formulario de la web y las
// escribe en la carpeta `entrada/` del kit `03-kit-auditoria-negocio`, con el
// mismo formato que tendría el cuestionario devuelto por email: los bloques y
// las preguntas **P1..P36 con su numeración**, que es por donde el informe las
// cita. Después basta con abrir el kit y decirle a Claude "audita este formulario".
//
// Uso:
//   node kit/traer-solicitudes.mjs                     # lista lo que hay pendiente
//   node kit/traer-solicitudes.mjs --bajar             # escribe los .md en entrada/
//   node kit/traer-solicitudes.mjs --bajar --marcar    # ...y las pasa a "en_curso"
//   node kit/traer-solicitudes.mjs --bajar --todas     # incluye las ya marcadas
//   node kit/traer-solicitudes.mjs --bajar --destino "D:/otra/ruta/entrada"
//
// Necesita la clave de servicio del proyecto Supabase, que **no se commitea**:
// ponla en un `.env.local` en la raíz del repo (ya está en .gitignore) como
//   SUPABASE_SERVICE_ROLE_KEY=...
// o pásala por el entorno al lanzar el comando.
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";
import { aMarkdown, nombreFichero } from "./formato.mjs";

const aqui = dirname(fileURLToPath(import.meta.url));
const raizRepo = resolve(aqui, "..");

const PROYECTO = process.env.SUPABASE_URL ?? "https://gotsjhofrcdnyxdwowel.supabase.co";
const DESTINO_POR_DEFECTO = resolve(
  raizRepo,
  "..",
  "..",
  "KITS Claude",
  "03-kit-auditoria-negocio",
  "entrada"
);

// --- Utilidades --------------------------------------------------------------
function cargarEnvLocal() {
  const ruta = join(raizRepo, ".env.local");
  if (!existsSync(ruta)) return;
  for (const linea of readFileSync(ruta, "utf8").split(/\r?\n/)) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(linea);
    if (!m) continue;
    const valor = m[2].replace(/^["']|["']$/g, "");
    if (!process.env[m[1]]) process.env[m[1]] = valor;
  }
}

async function consultar(ruta, opciones = {}) {
  const clave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!clave) {
    console.error(
      "Falta SUPABASE_SERVICE_ROLE_KEY.\n" +
        "Ponla en un .env.local en la raíz del repo (está en .gitignore) o en el entorno.\n" +
        "Se copia en Supabase → Project Settings → API Keys → service_role."
    );
    process.exit(1);
  }
  const respuesta = await fetch(`${PROYECTO}/rest/v1/${ruta}`, {
    ...opciones,
    headers: {
      apikey: clave,
      Authorization: `Bearer ${clave}`,
      "content-type": "application/json",
      ...(opciones.headers ?? {}),
    },
  });
  if (!respuesta.ok) {
    console.error(`Supabase respondió ${respuesta.status}: ${await respuesta.text()}`);
    process.exit(1);
  }
  return respuesta.status === 204 ? null : respuesta.json();
}

// --- Programa ----------------------------------------------------------------
cargarEnvLocal();

const args = process.argv.slice(2);
const bajar = args.includes("--bajar");
const marcar = args.includes("--marcar");
const todas = args.includes("--todas");
const iDestino = args.indexOf("--destino");
const destino = iDestino !== -1 ? resolve(args[iDestino + 1]) : DESTINO_POR_DEFECTO;

const filtro = todas ? "" : "&estado=eq.nueva";
const filas = await consultar(
  `solicitudes_auditoria?select=*${filtro}&order=creada_en.asc`
);

if (filas.length === 0) {
  console.log(todas ? "No hay ninguna solicitud." : "No hay solicitudes nuevas.");
  process.exit(0);
}

console.log(`${filas.length} solicitud(es):\n`);
for (const fila of filas) {
  const contestadas = Object.keys(fila.respuestas ?? {}).length;
  console.log(
    `  ${fila.creada_en.slice(0, 10)}  ${fila.estado.padEnd(10)}  ` +
      `${contestadas}/36  ${fila.negocio} — ${fila.contacto_email}` +
      (fila.web ? `  (${fila.web})` : "")
  );
}

if (!bajar) {
  console.log("\nAñade --bajar para escribirlas en la carpeta entrada/ del kit.");
  process.exit(0);
}

mkdirSync(destino, { recursive: true });
console.log(`\nEscribiendo en ${destino}\n`);

for (const fila of filas) {
  const nombre = nombreFichero(fila);
  writeFileSync(join(destino, nombre), aMarkdown(fila), "utf8");
  console.log(`  ✓ ${nombre}`);

  if (marcar && fila.estado === "nueva") {
    await consultar(`solicitudes_auditoria?id=eq.${fila.id}`, {
      method: "PATCH",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ estado: "en_curso" }),
    });
  }
}

console.log(
  `\nListo. Abre el kit y dile a Claude "audita este formulario".` +
    (marcar ? "" : "\n(Con --marcar además pasan a estado en_curso y no vuelven a salir.)")
);
