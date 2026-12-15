<?php
/**
 * Recibe los dos formularios de la web (la auditoría de /auditoria/ y el corto de la
 * portada) y, sin guardar nada en el servidor, manda dos correos por el buzón de IONOS:
 *
 *   1. El aviso al estudio (`destino` de config.php), con Reply-To al cliente y la
 *      solicitud adjunta como .json, que `node kit/de-correo.mjs` pasa al kit.
 *   2. El acuse al cliente: que ha llegado y qué pasa ahora. No repite sus respuestas.
 *
 * Contesta lo mismo que la antigua función de Supabase, para que el formulario no cambie:
 *   200 {ok, id} · 422 {faltan: [...]} · 429 ritmo · 403 origen · 4xx/5xx el resto.
 *
 * Protección: origen permitido, campo trampa (marca, no descarta), forma de los datos y límite de envíos
 * (3 por correo cada 10 min y 40 por hora en total). Los contadores guardan la huella
 * del correo y la hora, nada más, y se vacían solos.
 *
 * Compatible con PHP 7.4+. Necesita `_privado/config.php` (ver config.ejemplo.php).
 */
declare(strict_types=1);

use PHPMailer\PHPMailer\PHPMailer;

const PRIVADO = __DIR__ . '/_privado';
const WEB = 'https://undertactics.com';
const MAX_CUERPO = 200000;
const MAX_CAMPO = 200;
const MAX_RESPUESTA = 5000;
const POR_CORREO = 3;
const VENTANA_CORREO = 600;
const EN_TOTAL = 40;
const VENTANA_TOTAL = 3600;
/** La marca que pone FormularioContacto.tsx al final de P2 y P35. */
const MARCA_CORTO = '(formulario corto de la portada)';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function responder(int $estado, array $cuerpo): void
{
    http_response_code($estado);
    echo json_encode($cuerpo, JSON_UNESCAPED_UNICODE);
    exit;
}

/** Texto limpio: sin caracteres de control (salvo saltos y tabuladores) y con tope. */
function texto($valor, int $max): string
{
    if (!is_string($valor)) return '';
    $limpio = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $valor);
    if ($limpio === null) return ''; // UTF-8 roto
    return mb_substr(trim($limpio), 0, $max);
}

/** Para asuntos y cabeceras: una sola línea. */
function linea(string $valor): string
{
    return trim((string) preg_replace('/\s+/u', ' ', $valor));
}

/** Cuenta el envío si cabe en el límite. Si el contador falla, no bloquea a nadie. */
function dentroDelRitmo(string $correo): bool
{
    $f = @fopen(PRIVADO . '/ritmo.json', 'c+');
    if (!$f) {
        error_log('enviar.php: no se puede abrir _privado/ritmo.json');
        return true;
    }
    flock($f, LOCK_EX);
    $guardado = json_decode((string) stream_get_contents($f), true);
    $ahora = time();
    $vivas = function ($marcas, int $ventana) use ($ahora): array {
        return array_values(array_filter((array) $marcas, function ($t) use ($ahora, $ventana) {
            return is_int($t) && $t > $ahora - $ventana;
        }));
    };

    $total = $vivas($guardado['total'] ?? [], VENTANA_TOTAL);
    $correos = [];
    foreach ((array) ($guardado['correos'] ?? []) as $huella => $marcas) {
        $quedan = $vivas($marcas, VENTANA_CORREO);
        if ($quedan) $correos[$huella] = $quedan;
    }

    $huella = 'h' . hash('sha256', mb_strtolower($correo));
    $cabe = count($total) < EN_TOTAL && count($correos[$huella] ?? []) < POR_CORREO;
    if ($cabe) {
        $total[] = $ahora;
        $correos[$huella][] = $ahora;
    }

    ftruncate($f, 0);
    rewind($f);
    fwrite($f, (string) json_encode(['total' => $total, 'correos' => (object) $correos]));
    fflush($f);
    flock($f, LOCK_UN);
    fclose($f);
    return $cabe;
}

function nuevoCorreo(array $c, string $nombreRemitente): PHPMailer
{
    $m = new PHPMailer(true);
    $m->isSMTP();
    $m->Host = (string) $c['smtp_host'];
    $m->Port = (int) $c['smtp_puerto'];
    $m->SMTPSecure = (string) $c['smtp_cifrado'];
    $m->SMTPAuth = true;
    $m->Username = (string) $c['smtp_usuario'];
    $m->Password = (string) $c['smtp_clave'];
    $m->CharSet = PHPMailer::CHARSET_UTF8;
    $m->Timeout = 15;
    $m->isHTML(false);
    $m->setFrom((string) $c['remitente'], $nombreRemitente);
    return $m;
}

// --- Petición -----------------------------------------------------------------

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    responder(405, ['error' => 'metodo']);
}

$config = is_file(PRIVADO . '/config.php') ? require PRIVADO . '/config.php' : null;
if (!is_array($config)) {
    error_log('enviar.php: falta _privado/config.php');
    responder(500, ['error' => 'config']);
}

if (!in_array($_SERVER['HTTP_ORIGIN'] ?? '', (array) ($config['origenes'] ?? []), true)) {
    responder(403, ['error' => 'origen']);
}

$crudo = file_get_contents('php://input', false, null, 0, MAX_CUERPO + 1);
if (!is_string($crudo) || strlen($crudo) > MAX_CUERPO) responder(413, ['error' => 'tamano']);
$datos = json_decode($crudo, true);
if (!is_array($datos)) responder(400, ['error' => 'json']);

// Campo trampa (`nota_interna`; antes `direccion_fiscal`, que Chrome autorrellenaba con la
// dirección del cliente). Relleno no se descarta, porque podría ser una persona: el aviso
// llega marcado «[¿robot?]» y no se manda acuse, para que un robot no use el formulario
// para escribir a terceros. Lo que traiga no se copia en ningún sitio.
$sospechosa = texto($datos['nota_interna'] ?? '', MAX_CAMPO) !== ''
    || texto($datos['direccion_fiscal'] ?? '', MAX_CAMPO) !== '';

// Campos de una línea: un salto dentro partiría la ficha del aviso.
$s = [
    'negocio' => linea(texto($datos['negocio'] ?? '', MAX_CAMPO)),
    'ciudad' => linea(texto($datos['ciudad'] ?? '', MAX_CAMPO)),
    'sector' => linea(texto($datos['sector'] ?? '', MAX_CAMPO)),
    'web' => linea(texto($datos['web'] ?? '', 500)),
    'contacto_nombre' => linea(texto($datos['contacto_nombre'] ?? '', MAX_CAMPO)),
    'contacto_email' => linea(texto($datos['contacto_email'] ?? '', 254)),
    'contacto_telefono' => linea(texto($datos['contacto_telefono'] ?? '', 40)),
];

$faltan = [];
if (mb_strlen($s['negocio']) < 2) $faltan[] = 'negocio';
if (mb_strlen($s['contacto_nombre']) < 2) $faltan[] = 'contacto_nombre';
if (!filter_var($s['contacto_email'], FILTER_VALIDATE_EMAIL)) $faltan[] = 'contacto_email';
if (($datos['consentimiento'] ?? null) !== true) $faltan[] = 'consentimiento';
if ($faltan) responder(422, ['faltan' => $faltan]);

// Solo P1..P36, en orden y sin las vacías. La numeración la cita el informe del kit.
$respuestas = [];
foreach ((array) ($datos['respuestas'] ?? []) as $clave => $valor) {
    if (!is_string($clave) || !preg_match('/^P([1-9]|[12][0-9]|3[0-6])$/', $clave)) continue;
    $t = texto($valor, MAX_RESPUESTA);
    if ($t !== '') $respuestas[$clave] = $t;
}
uksort($respuestas, function ($a, $b) {
    return (int) substr($a, 1) <=> (int) substr($b, 1);
});

if (!dentroDelRitmo($s['contacto_email'])) responder(429, ['error' => 'ritmo']);

$corto = false;
foreach (['P2', 'P35'] as $p) {
    if (isset($respuestas[$p]) && substr($respuestas[$p], -strlen(MARCA_CORTO)) === MARCA_CORTO) $corto = true;
}

// Misma forma que una fila de la antigua tabla: así el kit la lee igual (kit/formato.mjs).
$solicitud = ['id' => bin2hex(random_bytes(4)), 'creada_en' => gmdate('c'), 'origen' => 'web']
    + $s
    + ['formulario' => $corto ? 'corto' : 'auditoria', 'trampa' => $sospechosa, 'respuestas' => (object) $respuestas];

require PRIVADO . '/PHPMailer/Exception.php';
require PRIVADO . '/PHPMailer/PHPMailer.php';
require PRIVADO . '/PHPMailer/SMTP.php';

// --- 1. Aviso al estudio: si no sale, la solicitud se pierde, así que es un error ---

$tipo = $corto ? 'Contacto' : 'Auditoría';
$ficha = [
    $corto ? 'Mensaje del formulario corto de la portada.' : 'Solicitud de auditoría (cuestionario completo).',
    '',
];
if ($sospechosa) {
    $ficha[] = 'OJO: venía relleno el campo trampa. Puede ser un robot o el autorrelleno del';
    $ficha[] = 'navegador de una persona. Al cliente NO se le ha mandado el acuse: si es real,';
    $ficha[] = 'contéstale tú.';
    $ficha[] = '';
}
$ficha = array_merge($ficha, [
    'Negocio: ' . $s['negocio'],
    'Sector: ' . ($s['sector'] ?: 'sin indicar'),
    'Ciudad: ' . ($s['ciudad'] ?: 'sin indicar'),
    'Web: ' . ($s['web'] ?: 'no la han indicado'),
    'Contacto: ' . $s['contacto_nombre'] . ' · ' . $s['contacto_email']
        . ($s['contacto_telefono'] ? ' · ' . $s['contacto_telefono'] : ''),
    'Respondidas: ' . count($respuestas) . ' de 36',
    'Referencia: ' . $solicitud['id'],
    '',
    '----------------------------------------',
    '',
]);
foreach ($respuestas as $p => $r) {
    $ficha[] = $p;
    $ficha[] = $r;
    $ficha[] = '';
}
$ficha[] = '----------------------------------------';
$ficha[] = 'Al responder a este correo le escribes a ' . $s['contacto_email'] . '.';
$ficha[] = 'Para el kit: guarda el adjunto y ejecuta  node kit/de-correo.mjs <ruta del .json>';

try {
    $aviso = nuevoCorreo($config, 'Web de Undertactics');
    $aviso->addAddress((string) $config['destino']);
    $aviso->addReplyTo($s['contacto_email'], linea($s['contacto_nombre']));
    $aviso->Subject = mb_substr(linea(($sospechosa ? '[¿robot?] ' : '') . $tipo . ' · ' . $s['negocio']), 0, 120);
    $aviso->Body = implode("\n", $ficha);
    $aviso->addStringAttachment(
        (string) json_encode($solicitud, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT),
        substr($solicitud['creada_en'], 0, 10) . '-' . $solicitud['id'] . '.json',
        PHPMailer::ENCODING_BASE64,
        'application/json'
    );
    $aviso->send();
} catch (Throwable $e) {
    error_log('enviar.php: el aviso al estudio no salió: ' . $e->getMessage());
    responder(500, ['error' => 'correo']);
}

// --- 2. Acuse al cliente: si falla, la solicitud ya llegó; solo se anota -----------
// Solo el nombre de pila y nada de lo que escribió: así no sirve para mandar texto
// ajeno a terceros, y si se equivocó de correo el desconocido no ve sus respuestas.

$pila = (string) preg_replace("/[^\\p{L}'\\-]/u", '', explode(' ', $s['contacto_nombre'])[0]);
$pila = mb_substr($pila, 0, 30);
$acuse = array_merge(
    [$pila !== '' ? "Hola, {$pila}:" : 'Hola:', ''],
    $corto
        ? [
            'Nos ha llegado tu mensaje. Vamos a leerlo con calma y te contestamos a este correo,',
            'con lo que veamos y las dudas que nos queden.',
            '',
            'Si quieres adelantar trabajo, la auditoría completa nos da el detalle de cómo',
            'trabajáis: ' . WEB . '/auditoria/',
        ]
        : [
            'Nos ha llegado tu cuestionario de auditoría, con ' . count($respuestas) . ' de las 36 respuestas.',
            '',
            'Lo primero que hacemos es leerlo entero y mirar tu web por fuera. Si falta algo',
            'importante, te escribimos antes de ponernos. El informe tarda unos días y te llega',
            'a este correo; no tienes que hacer nada más.',
            '',
            'Si quieres añadir o corregir algo, contesta a este correo.',
        ],
    [
        '',
        'Álvaro de Undertactics',
        'Undertactics · ' . WEB,
        '',
        '--',
        'Te escribimos porque has enviado el formulario de undertactics.com. Es el único',
        'correo automático que vas a recibir: no te apuntamos a ningún boletín.',
        'Cómo tratamos tus datos: ' . WEB . '/privacidad/',
    ]
);

if ($sospechosa) responder(200, ['ok' => true, 'id' => $solicitud['id']]);

try {
    $correo = nuevoCorreo($config, 'Undertactics');
    $correo->addAddress($s['contacto_email']);
    $correo->addReplyTo((string) $config['remitente'], 'Undertactics');
    $correo->addCustomHeader('Auto-Submitted', 'auto-replied');
    $correo->Subject = $corto ? 'Hemos recibido tu mensaje' : 'Hemos recibido tu solicitud de auditoría';
    $correo->Body = implode("\n", $acuse);
    $correo->send();
} catch (Throwable $e) {
    error_log('enviar.php: el acuse al cliente no salió (' . $solicitud['id'] . '): ' . $e->getMessage());
}

responder(200, ['ok' => true, 'id' => $solicitud['id']]);
