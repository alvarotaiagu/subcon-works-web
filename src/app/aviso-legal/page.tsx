import type { Metadata } from "next";
import Link from "next/link";
import { CabeceraInterior, nitidezInterior } from "@/components/ui/CabeceraInterior";
import { DatoTitular } from "@/components/ui/DatoTitular";
import { site } from "@/content/site";
import { robotsIndexable } from "@/lib/indexable";

export const metadata: Metadata = {
  title: `Aviso legal — ${site.nombre}`,
  description: `Quién es el titular de ${site.nombre}, cómo contactar y las condiciones de uso de esta web.`,
  robots: robotsIndexable,
};

/**
 * Aviso legal (art. 10 de la LSSI).
 *
 * El titular es una persona física, empresario individual, que opera bajo el nombre
 * comercial Undertactics: sin datos registrales ni forma societaria. Nombre, NIF y
 * domicilio salen de `site.titular` (los mismos que la política de privacidad); lo que
 * falte se ve como [PENDIENTE] y no se inventa.
 */
function Apartado({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-conducto py-10">
      <h2 className="mb-4 text-xl font-medium text-hueso md:text-2xl">{titulo}</h2>
      <div className="space-y-4 text-apagado-abajo">{children}</div>
    </section>
  );
}

function Fila({ etiqueta, children }: { etiqueta: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[11rem_1fr] sm:gap-6">
      <dt className="font-mono-label text-xs">{etiqueta}</dt>
      <dd className="text-hueso">{children}</dd>
    </div>
  );
}

export default function AvisoLegalPage() {
  return (
    <div style={nitidezInterior("avisoLegal")}>
      <CabeceraInterior pagina="avisoLegal" arriba="Quién está" em="detrás" className="mb-14">
        <p className="mt-8 max-w-3xl text-lg text-apagado-abajo">
          Los datos del titular de esta web y las condiciones para usarla, tal como pide el
          artículo 10 de la Ley 34/2002, de servicios de la sociedad de la información y de
          comercio electrónico (LSSI).
        </p>
      </CabeceraInterior>

      <div className="container-max pb-[var(--space-section)]">
        <div className="max-w-3xl">
          <Apartado titulo="Titular del sitio web">
            <dl className="space-y-3">
              <Fila etiqueta="Titular">
                <DatoTitular valor={site.titular.nombre} />
              </Fila>
              <Fila etiqueta="Condición">
                Persona física, empresario individual
              </Fila>
              <Fila etiqueta="Nombre comercial">{site.nombre}</Fila>
              <Fila etiqueta="NIF">
                <DatoTitular valor={site.titular.nif} />
              </Fila>
              <Fila etiqueta="Domicilio">
                <DatoTitular valor={site.titular.domicilio} />
              </Fila>
              <Fila etiqueta="Correo">
                <a href={`mailto:${site.email}`} className="link-underline inline-flex min-h-6 items-center">
                  {site.email}
                </a>
              </Fila>
            </dl>
          </Apartado>

          <Apartado titulo="Actividad">
            <p>
              Servicios de programación y desarrollo de software, de desarrollo web y de
              automatización de procesos para negocios y autónomos.
            </p>
          </Apartado>

          <Apartado titulo="Condiciones de uso">
            <p>
              Entrar en esta web es gratis y supone aceptar estas condiciones. Te comprometes a
              usarla de buena fe y conforme a la ley: sin intentar acceder a partes que no son
              públicas, sin sobrecargarla a propósito y sin usarla para fines ilícitos.
            </p>
            <p>
              El titular procura que lo publicado sea correcto y esté al día, pero no garantiza que
              esté libre de errores ni que el sitio esté siempre disponible, y puede modificarlo o
              retirarlo sin aviso previo. Las webs de otras personas o negocios a las que se enlaza
              (por ejemplo, en los proyectos) son de sus titulares, y el titular de esta no responde
              de lo que contengan.
            </p>
            <p>
              Los datos personales que se envíen por los formularios se tratan como explica la{" "}
              <Link href="/privacidad/" className="link-underline text-hueso">
                política de privacidad
              </Link>
              .
            </p>
          </Apartado>

          <Apartado titulo="Propiedad intelectual">
            <p>
              Los textos, el diseño, el código, el logotipo y las imágenes de esta web son del
              titular o se usan con permiso de quien los creó, y están protegidos por la normativa
              de propiedad intelectual e industrial. No se pueden copiar, distribuir ni transformar
              sin permiso previo y por escrito, salvo lo que la ley permita expresamente (por
              ejemplo, la cita con indicación de la fuente).
            </p>
            <p>
              Los nombres, logotipos y marcas de los negocios que aparecen en la sección de
              proyectos pertenecen a sus respectivos titulares y se muestran solo para enseñar el
              trabajo realizado.
            </p>
          </Apartado>

          <Apartado titulo="Legislación aplicable">
            <p>
              Este aviso se rige por la legislación española. Para cualquier conflicto serán
              competentes los juzgados y tribunales que correspondan conforme a la normativa
              aplicable; si eres consumidor, los de tu domicilio, cuando así lo establezca la ley.
            </p>
            <p>
              Para cualquier duda sobre este aviso, escribe a{" "}
              <a href={`mailto:${site.email}`} className="link-underline text-hueso">
                {site.email}
              </a>
              .
            </p>
          </Apartado>
        </div>
      </div>
    </div>
  );
}
