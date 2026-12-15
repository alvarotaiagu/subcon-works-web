import type { Metadata } from "next";
import { CabeceraInterior, nitidezInterior } from "@/components/ui/CabeceraInterior";
import { DatoTitular } from "@/components/ui/DatoTitular";
import { site } from "@/content/site";
import { robotsIndexable } from "@/lib/indexable";
import Link from "next/link";

export const metadata: Metadata = {
  title: `Privacidad — ${site.nombre}`,
  description: "Qué datos se recogen en el formulario de auditoría, para qué y durante cuánto.",
  robots: robotsIndexable,
};

/**
 * Política de privacidad del formulario de auditoría.
 *
 * El responsable es el mismo titular que figura en el aviso legal: persona física
 * (empresario individual) que opera bajo el nombre comercial Undertactics. Sus datos
 * salen de `site.titular`; los que falten se ven como [PENDIENTE] y no se inventan.
 * Hay que completarlos antes de que el formulario reciba una sola solicitud real.
 */
function Apartado({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-conducto py-10">
      <h2 className="mb-4 text-xl font-medium text-hueso md:text-2xl">{titulo}</h2>
      <div className="space-y-4 text-apagado-abajo">{children}</div>
    </section>
  );
}

export default function PrivacidadPage() {
  return (
    <div style={nitidezInterior("privacidad")}>
      <CabeceraInterior pagina="privacidad" arriba="Qué hacemos" em="con tus datos" className="mb-14">
        <p className="mt-8 max-w-3xl text-lg text-apagado-abajo">
          En esta web solo se recogen datos en un sitio: el formulario de la auditoría. Ni hay
          analítica, ni hay publicidad, ni hay cookies de terceros.
        </p>
      </CabeceraInterior>

      <div className="container-max pb-[var(--space-section)]">
        <div className="max-w-3xl">
          <Apartado titulo="Quién responde">
            <p>
              El responsable del tratamiento es{" "}
              <strong className="font-medium text-hueso">
                <DatoTitular valor={site.titular.nombre} />
              </strong>
              , con NIF <DatoTitular valor={site.titular.nif} />, empresario individual que opera
              bajo el nombre comercial {site.nombre}. Domicilio:{" "}
              <DatoTitular valor={site.titular.domicilio} />. Para cualquier cosa relacionada con
              esto:{" "}
              <a href={`mailto:${site.email}`} className="link-underline text-hueso">
                {site.email}
              </a>
              . Los mismos datos están en el{" "}
              <Link href="/aviso-legal/" className="link-underline text-hueso">
                aviso legal
              </Link>
              .
            </p>
          </Apartado>

          <Apartado titulo="Qué se recoge">
            <p>
              Lo que escribas en el formulario de auditoría: el nombre del negocio, la ciudad, el
              sector, la dirección de vuestra web si la tenéis, tu nombre, tu correo, tu teléfono si
              lo pones, y las respuestas a las preguntas del cuestionario.
            </p>
            <p>
              No se recoge tu dirección IP, ni se te pone ninguna cookie de seguimiento, ni se
              guarda de qué página vienes. Lo único que se guarda en tu navegador es el borrador de
              tus respuestas, para que no las pierdas si cierras la pestaña: eso se queda en tu
              ordenador y se borra al enviar el formulario.
            </p>
            <p>
              El cuestionario <strong className="font-medium text-hueso">no pide</strong>{" "}
              datos de vuestros clientes, contraseñas ni accesos a vuestros programas. Si llega algo
              así igualmente, se borra sin usarlo y te avisamos.
            </p>
            <p>
              El diagnóstico rápido no envía ni guarda tus respuestas; solo pasan a la auditoría si
              pulsas el botón, y ahí aplica lo de arriba.
            </p>
          </Apartado>

          <Apartado titulo="Para qué">
            <p>
              Para preparar el informe que has pedido y para responderte. Nada más: ni se te apunta
              a un boletín, ni se te manda publicidad después, ni se usan tus respuestas como
              ejemplo en ningún sitio sin que nos digas que sí por escrito.
            </p>
            <p>
              La base legal es la aplicación de medidas precontractuales a petición tuya (artículo
              6.1.b del RGPD): nos lo pides tú rellenando el formulario.
            </p>
          </Apartado>

          <Apartado titulo="Dónde se guardan y quién los ve">
            <p>
              El formulario no guarda nada en la web: lo que mandas nos llega por correo al buzón
              del estudio, en <strong className="font-medium text-hueso">IONOS</strong>, que también
              aloja esta web en servidores de la Unión Europea. Solo lo leemos nosotros. Al enviarlo
              te mandamos un único correo para confirmarte que ha llegado, sin repetir tus
              respuestas.
            </p>
            <p>
              El informe se redacta con herramientas de IA de{" "}
              <strong className="font-medium text-hueso">Anthropic</strong>, que procesa las
              respuestas para generarlo y no las usa para entrenar sus modelos. Aparte de esos dos
              proveedores, no se cede nada a nadie.
            </p>
          </Apartado>

          <Apartado titulo="Cuánto tiempo">
            <p>
              Un año desde que nos escribes, si no acabamos trabajando juntos. Si acabamos
              trabajando juntos, lo que dure la relación y los plazos que exija la ley después.
              Puedes pedir que se borren antes y se borran.
            </p>
          </Apartado>

          <Apartado titulo="Tus derechos">
            <p>
              Puedes pedir ver lo que tenemos, corregirlo, borrarlo, limitar su uso, oponerte a él o
              llevártelo a otro sitio. Se hace escribiendo a{" "}
              <a href={`mailto:${site.email}`} className="link-underline text-hueso">
                {site.email}
              </a>{" "}
              — sin formularios ni trámites, y se contesta en menos de un mes.
            </p>
            <p>
              Si crees que no lo estamos haciendo bien, puedes reclamar ante la Agencia Española de
              Protección de Datos (
              <a
                href="https://www.aepd.es"
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline text-hueso"
              >
                aepd.es
              </a>
              ).
            </p>
          </Apartado>

          <Apartado titulo="Cookies">
            <p>
              Esta web no usa cookies de seguimiento ni analítica. Lo único que se guarda en tu
              navegador es el borrador del formulario, el hecho de que ya has visto el aviso y,
              solo mientras tengas la pestaña abierta, que ya has visto la animación de entrada,
              para no repetírtela. Ninguna de las tres cosas sale de tu ordenador.
            </p>
          </Apartado>
        </div>
      </div>
    </div>
  );
}
