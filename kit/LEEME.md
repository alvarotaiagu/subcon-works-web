# Del formulario de la web al kit de auditoría

La sección «Auditoría gratuita» de la web recoge el cuestionario **«Cómo
trabajáis por dentro»** — las mismas 36 preguntas, con la misma numeración
P1–P36, que el kit `KITS Claude/03-kit-auditoria-negocio`.

Esta carpeta tiene el puente entre las dos cosas.

## El circuito completo

```
 el negocio rellena          IONOS (mismo dominio)          buzón contacto@undertactics.com
 /auditoria/ en la web  ──POST──▶  /auditoria/enviar.php  ──▶  aviso con <fecha>-<id>.json adjunto
 (o el formulario corto)                  │                                  │
                                          └──▶ acuse al cliente     guardas el adjunto
                                                                             │
                                               node kit/de-correo.mjs <el .json>
                                                                             ▼
                                    KITS Claude/03-kit-auditoria-negocio/entrada/
                                                                             │
                                                    «audita este formulario»
                                                                             ▼
                                                       informe en workspace/
```

La web no guarda nada en el servidor ni habla con el kit: te manda la solicitud
por correo y tú la pasas al kit cuando te pones.

Hasta el 2026-11-18 iba a una Edge Function de Supabase. El plan gratuito pausaba
el proyecto y el formulario se caía sin avisar, así que se cambió a PHP en el
mismo hosting. `traer-solicitudes.mjs` queda solo para las solicitudes antiguas
que hubiera en esa tabla.

## Cómo se usa

```bash
# un .json guardado del correo
node kit/de-correo.mjs "C:/Users/alvar/Downloads/2026-11-18-a1b2c3d4.json"

# varios a la vez, o a otra carpeta
node kit/de-correo.mjs uno.json otro.json --destino "ruta/a/entrada"
```

El aviso del formulario corto de la portada trae solo P2 y P35, marcadas con
«(formulario corto de la portada)».

## Montarlo en IONOS

Todo vive en `public/auditoria/`, así que el build (`out/`) ya lo lleva:

| Fichero | Qué es |
|---|---|
| `enviar.php` | recibe el formulario y manda los dos correos |
| `_privado/.htaccess` | impide abrir nada de `_privado/` desde el navegador |
| `_privado/PHPMailer/` | PHPMailer 6.9.3 (LGPL), para enviar por SMTP |
| `_privado/config.ejemplo.php` | plantilla de la configuración |
| `_privado/config.php` | **no está en git**: lo creas tú en el servidor |
| `_privado/ritmo.json` | lo crea `enviar.php`: contadores del límite de envíos |

La primera vez, en el servidor: copia `config.ejemplo.php` como `config.php` en
la misma carpeta y pon la contraseña del buzón. Al subir un build nuevo, **no
borres `config.php`**: no viene en `out/`.

Si el formulario da «Algo ha fallado de nuestra parte», mira el registro de
errores de PHP en el panel de IONOS: `enviar.php` escribe ahí por qué no salió
el correo (sin datos del cliente).

## Lo que se escribe en `entrada/`

Un `.md` por solicitud, llamado `<fecha>-<negocio>.md`, con:

- una **ficha de contacto** arriba (negocio, sector, ciudad, web, contacto);
- los **siete bloques** con sus preguntas numeradas P1–P36 y la respuesta
  debajo de cada una, tal cual la escribieron;
- las que quedaron vacías marcadas como `_(sin contestar)_`;
- un apartado final de **huecos** con la lista de las que faltan, para que el
  informe las marque como «sin datos» en vez de inventárselas.

Es el mismo formato del ejemplo del kit
(`ejemplos/negocio-de-practica/formulario-relleno.md`), así que la skill
`auditoria-negocio` lo lee sin que haya que tocarle nada. El formato está en
`kit/formato.mjs`, compartido por los dos scripts.

## Qué pasa si cambias las preguntas

La numeración manda. El informe cita las respuestas por su número, así que si
quitas una pregunta **deja los números que queden** y no renumeres. Hay que
tocar los dos sitios a la vez:

- `src/content/auditoria.ts` — lo que ve quien rellena;
- `kit/formato.mjs` (la constante `BLOQUES`) — lo que se escribe en `entrada/`.

`enviar.php` acepta cualquier clave entre `P1` y `P36` y descarta el resto, así
que no hace falta tocarlo salvo que pases de 36 preguntas.

## Protección

| Qué | Cómo |
|---|---|
| Origen | solo acepta envíos desde `undertactics.com` y `www.` (`origenes` en `config.php`) |
| Robots | campo trampa `nota_interna` (antes `direccion_fiscal`, que Chrome autorrellenaba): si viene relleno, el aviso llega con «[¿robot?]» en el asunto y no se manda acuse al cliente |
| Forma | negocio, nombre, correo válido y consentimiento; respuestas de hasta 5000 caracteres |
| Ritmo | 3 envíos por correo cada 10 min y 40 por hora en total; guarda la huella del correo y la hora, nada más |
| Acuse | solo lleva el nombre de pila: no repite respuestas ni el nombre del negocio, para que no sirva para mandar texto ajeno a terceros |
