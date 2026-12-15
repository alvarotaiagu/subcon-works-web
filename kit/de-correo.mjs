#!/usr/bin/env node
// Pasa al kit una solicitud que ha llegado por correo. El aviso de la web
// (public/auditoria/enviar.php) trae la solicitud adjunta como `<fecha>-<id>.json`:
// guárdalo y este script escribe el .md en la carpeta `entrada/` del kit
// `03-kit-auditoria-negocio`, con el mismo formato de siempre (kit/formato.mjs).
// Después basta con abrir el kit y decirle a Claude "audita este formulario".
//
// Uso:
//   node kit/de-correo.mjs "C:/Users/.../Descargas/2026-11-18-a1b2c3d4.json"
//   node kit/de-correo.mjs uno.json otro.json             # varios a la vez
//   node kit/de-correo.mjs uno.json --destino "D:/otra/ruta/entrada"
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";
import { aMarkdown, nombreFichero } from "./formato.mjs";

const aqui = dirname(fileURLToPath(import.meta.url));
const DESTINO_POR_DEFECTO = resolve(aqui, "..", "..", "..", "KITS Claude", "03-kit-auditoria-negocio", "entrada");

const args = process.argv.slice(2);
const iDestino = args.indexOf("--destino");
const destino = iDestino !== -1 ? resolve(args[iDestino + 1]) : DESTINO_POR_DEFECTO;
const ficheros = args.filter((_, i) => iDestino === -1 || (i !== iDestino && i !== iDestino + 1));

if (ficheros.length === 0) {
  console.error('Uso: node kit/de-correo.mjs <solicitud.json> [más.json] [--destino "ruta/entrada"]');
  process.exit(1);
}

mkdirSync(destino, { recursive: true });
console.log(`Escribiendo en ${destino}\n`);

let fallos = 0;
for (const ruta of ficheros) {
  let fila;
  try {
    fila = JSON.parse(readFileSync(ruta, "utf8"));
  } catch (e) {
    console.error(`  ✗ ${ruta}: no es un .json legible (${e.message})`);
    fallos++;
    continue;
  }
  if (!fila?.negocio || !fila?.creada_en) {
    console.error(`  ✗ ${ruta}: no parece una solicitud de la web (falta negocio o creada_en)`);
    fallos++;
    continue;
  }
  const nombre = nombreFichero(fila);
  writeFileSync(join(destino, nombre), aMarkdown(fila), "utf8");
  console.log(`  ✓ ${nombre}${fila.formulario === "corto" ? "  (formulario corto: solo P2 y P35)" : ""}`);
}

if (fallos) process.exit(1);
console.log(`\nListo. Abre el kit y dile a Claude "audita este formulario".`);
