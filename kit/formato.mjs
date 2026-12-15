// El formato que el kit `03-kit-auditoria-negocio` espera en `entrada/`: los bloques y
// las preguntas **P1..P36 con su numeración**, que es por donde el informe las cita.
// Lo usan traer-solicitudes.mjs (las filas antiguas de Supabase) y de-correo.mjs (el
// .json que llega adjunto en el aviso de la web). Una solicitud tiene la forma de una
// fila: { id, creada_en, negocio, sector, ciudad, web, contacto_*, respuestas }.
//
// Se repite aquí a propósito (y en src/content/auditoria.ts): estos scripts tienen que
// poder ejecutarse sin importar nada del build de Next, y el informe cita por número.
export const BLOQUES = [
  ["El negocio", [
    ["P1", "Nombre del negocio"],
    ["P2", "A qué os dedicáis, en una frase"],
    ["P3", "Ciudad"],
    ["P4", "¿Cuántas personas trabajáis y qué hace cada una?"],
    ["P5", "Horario de atención al público"],
    ["P6", "¿A cuántos clientes atendéis a la semana, más o menos?"],
  ]],
  ["Cómo os llegan los clientes", [
    ["P7", "¿Por dónde os contactan? Ordénalo de más a menos"],
    ["P8", "¿Quién responde a esas llamadas y mensajes, y desde qué dispositivo?"],
    ["P9", "¿Cuánto se tarda normalmente en contestar un mensaje?"],
    ["P10", "¿Qué pasa con las llamadas y mensajes que llegan fuera de horario o cuando estáis ocupados?"],
    ["P11", "¿Cuántas consultas de clientes nuevos entran a la semana, más o menos?"],
  ]],
  ["Agenda y citas", [
    ["P12", "¿Dónde apuntáis las citas?"],
    ["P13", "¿Quién las apunta, y desde dónde se puede consultar la agenda?"],
    ["P14", "¿Puede el cliente reservar él solo por internet, sin llamar?"],
    ["P15", "¿Cómo le recordáis la cita al cliente? ¿Quién lo hace, y cuánto tiempo se le va a la semana?"],
    ["P16", "¿Cuántas citas se pierden por no presentarse o cancelar? ¿Cuánto factura de media una cita?"],
  ]],
  ["Presupuestos, cobro y facturación", [
    ["P17", "¿Cómo preparáis un presupuesto y cómo se lo hacéis llegar al cliente?"],
    ["P18", "¿Cuántos presupuestos mandáis al mes, y cuántos acaban en trabajo?"],
    ["P19", "¿Cómo cobráis?"],
    ["P20", "¿Quién hace las facturas y con qué programa? ¿Cuánto tiempo al mes os lleva?"],
    ["P21", "¿Tenéis impagos, o pagos pendientes que se os olvida reclamar?"],
  ]],
  ["Después de la venta", [
    ["P22", "Cuando un cliente termina, ¿qué pasa? ¿Volvéis a hablar con él?"],
    ["P23", "¿Pedís reseñas? ¿Cuántas tenéis ahora mismo y con qué nota?"],
    ["P24", "¿Vuestros clientes deberían volver cada cierto tiempo? ¿Cómo les avisáis?"],
    ["P25", "¿Mandáis alguna comunicación cada cierto tiempo? ¿Con qué herramienta?"],
  ]],
  ["Herramientas y datos", [
    ["P26", "Lista de programas y aplicaciones que pagáis"],
    ["P27", "¿Dónde está la información de vuestros clientes?"],
    ["P28", "¿Hay copia de seguridad de eso? ¿Quién la hace y cada cuánto?"],
    ["P29", "¿Quién tiene acceso a esa información? Si mañana esa persona no viene, ¿se puede seguir?"],
    ["P30", "¿Qué números miráis cada mes para saber si el negocio va bien?"],
  ]],
  ["Tiempo, IA y objetivos", [
    ["P31", "Las 3 tareas repetitivas que más tiempo os comen"],
    ["P32", "¿Cuánto cuesta más o menos una hora de trabajo de quien hace esas tareas?"],
    ["P33", "¿Habéis probado alguna herramienta de IA o de automatización? ¿Qué pasó?"],
    ["P34", "¿Qué os preocuparía de usar inteligencia artificial con vuestros clientes?"],
    ["P35", "Si pudieras arreglar una sola cosa del día a día, ¿cuál sería?"],
    ["P36", "¿Qué presupuesto tienes en mente para montarlo? ¿Y para el mantenimiento mensual?"],
  ]],
];

function sinAcentos(texto) {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function aSlug(texto) {
  return sinAcentos(texto)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 50) || "sin-nombre";
}

function fechaLarga(iso) {
  return new Date(iso).toLocaleDateString("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Madrid",
  });
}

/** Convierte una fila en el markdown que el kit espera encontrar en entrada/. */
export function aMarkdown(fila) {
  const r = fila.respuestas ?? {};
  const contestadas = Object.keys(r).length;
  const sinContestar = [];

  const partes = [
    `# Formulario relleno · ${fila.negocio}`,
    "",
    `Recibido por el formulario de la web el **${fechaLarga(fila.creada_en)}**.`,
    "Se transcribe tal cual lo escribió el negocio, sin corregir ni reordenar.",
    "",
    "## Ficha de contacto",
    "",
    `- **Negocio:** ${fila.negocio}`,
    `- **Sector declarado:** ${fila.sector || "sin indicar"}`,
    `- **Ciudad:** ${fila.ciudad || "sin indicar"}`,
    `- **Web:** ${fila.web || "no tienen o no la han indicado"}`,
    `- **Contacto:** ${fila.contacto_nombre} · ${fila.contacto_email}${
      fila.contacto_telefono ? ` · ${fila.contacto_telefono}` : ""
    }`,
    `- **Respondidas:** ${contestadas} de 36`,
    `- **Referencia:** \`${fila.id}\``,
    "",
    "---",
    "",
  ];

  BLOQUES.forEach(([titulo, preguntas], i) => {
    partes.push(`## Bloque ${i + 1} · ${titulo}`, "");
    for (const [id, etiqueta] of preguntas) {
      const respuesta = (r[id] ?? "").trim();
      // Las que ya acaban en "?" no llevan dos puntos detrás.
      const cierre = /[?:]$/.test(etiqueta) ? "" : ":";
      partes.push(`**${id}.** ${etiqueta}${cierre}`);
      if (respuesta) {
        partes.push(respuesta);
      } else {
        partes.push("_(sin contestar)_");
        sinContestar.push(id);
      }
      partes.push("");
    }
    partes.push("---", "");
  });

  partes.push(
    "## Huecos",
    "",
    sinContestar.length === 0
      ? "Ninguno: contestó las 36."
      : `Sin contestar (${sinContestar.length}): ${sinContestar.join(", ")}. ` +
        "El informe tiene que marcarlas como «sin datos», no rellenarlas por su cuenta.",
    ""
  );

  return partes.join("\n");
}

/** Nombre del .md en entrada/: `<fecha>-<negocio>.md`. */
export function nombreFichero(fila) {
  return `${fila.creada_en.slice(0, 10)}-${aSlug(fila.negocio)}.md`;
}
