export const site = {
  nombre: "Undertactics",
  // El titular del hero (spec 002 §3.6, §3.13): sus dos líneas, seguidas.
  tagline: "Lo de arriba vende. Lo de abajo trabaja.",
  // Descripción del hero y `description` de la portada (§3.13; P-04).
  descripcion:
    "Consultora tecnológica para pymes y autónomos: inteligencia artificial, automatización de procesos, software a medida y desarrollo web.",
  email: "contacto@undertactics.com",
  // Teléfono: no se publica ninguno hasta que haya una línea de estudio.
  // No se inventa: el contacto entra por correo y por el formulario.
  telefono: null,
  // Titular de Undertactics: persona física (empresario individual), no sociedad. Los tres
  // datos van en el aviso legal y en la política de privacidad, y salen de aquí para que
  // no se contradigan. Los que empiezan por «[PENDIENTE» se pintan resaltados (componente
  // `DatoTitular`) y NO se inventan: al sustituirlos por el dato real, el resaltado
  // desaparece solo.
  titular: {
    nombre: "Álvaro Taibo Aguza",
    nif: "45969052X",
    domicilio: "Calle Nueva, 3, 06260 Bienvenida (Badajoz)",
  },
  // Lo que enseña el pie: «Localidad, Extremadura».
  ubicacion: "Bienvenida, Badajoz, Extremadura",
  zonaHoraria: "Europe/Madrid",
  nav: [
    { label: "Servicios", href: "/#servicios" },
    { label: "Soluciones", href: "/#soluciones" },
    { label: "Proyectos", href: "/#trabajos" },
    { label: "Herramientas", href: "/herramientas/" },
    { label: "Proceso", href: "/#proceso" },
    { label: "Contacto", href: "/#contacto" },
  ],
  cta: "Solicitar diagnóstico",
  ctaHref: "/#contacto",
  redes: [
    // [PENDIENTE] perfiles reales del estudio — hasta entonces no se enlaza a "#".
  ] as ReadonlyArray<{ label: string; href: string }>,
} as const;
