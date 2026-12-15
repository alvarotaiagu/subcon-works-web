/**
 * Envío del formulario de auditoría.
 *
 * El sitio es un export estático alojado en IONOS. La solicitud va a
 * `public/auditoria/enviar.php`, en el mismo dominio, que valida, limita el ritmo y
 * manda dos correos por el buzón del estudio: el aviso con la solicitud adjunta y el
 * acuse al cliente. No se guarda nada en el servidor. (Hasta 2026-11-18 iba a una Edge
 * Function de Supabase; el plan gratuito pausaba el proyecto y el formulario caía.)
 *
 * Solo funciona donde haya PHP: en `next dev` y en GitHub Pages el envío falla con
 * «servidor». `NEXT_PUBLIC_AUDITORIA_ENDPOINT` permite apuntar a otro sitio sin tocar
 * el código.
 */
const ENDPOINT = process.env.NEXT_PUBLIC_AUDITORIA_ENDPOINT || "/auditoria/enviar.php";

export interface SolicitudAuditoria {
  negocio: string;
  ciudad?: string;
  sector?: string;
  web?: string;
  contacto_nombre: string;
  contacto_email: string;
  contacto_telefono?: string;
  consentimiento: boolean;
  /** { "P1": "…", "P7": "…" } — solo las contestadas. */
  respuestas: Record<string, string>;
  /**
   * Campo trampa: vacío en un envío humano. Antes se llamaba `direccion_fiscal` y el
   * autorrelleno de Chrome le metía la dirección: el servidor ya no descarta, solo marca.
   */
  nota_interna?: string;
}

export type ResultadoEnvio =
  | { ok: true; id: string | null }
  | { ok: false; motivo: "validacion" | "ritmo" | "red" | "servidor"; detalle?: string[] };

export async function enviarSolicitud(datos: SolicitudAuditoria): Promise<ResultadoEnvio> {
  let respuesta: Response;
  try {
    respuesta = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...datos, origen: "web" }),
    });
  } catch {
    return { ok: false, motivo: "red" };
  }

  if (respuesta.ok) {
    const cuerpo = (await respuesta.json().catch(() => ({}))) as { id?: string };
    return { ok: true, id: cuerpo.id ?? null };
  }
  if (respuesta.status === 429) return { ok: false, motivo: "ritmo" };
  if (respuesta.status === 422) {
    const cuerpo = (await respuesta.json().catch(() => ({}))) as { faltan?: string[] };
    return { ok: false, motivo: "validacion", detalle: cuerpo.faltan };
  }
  return { ok: false, motivo: "servidor" };
}
