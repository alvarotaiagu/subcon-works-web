<?php
// Copia este fichero como `config.php` en la misma carpeta DEL SERVIDOR y pon la
// contraseña del buzón. `config.php` no se commitea (.gitignore) ni se sirve por la web
// (.htaccess de esta carpeta). Si falta, enviar.php responde 500 y no manda nada.
return [
    // Buzón de IONOS con el que se envía (y al que llegan las solicitudes).
    'smtp_host' => 'smtp.ionos.es',
    'smtp_puerto' => 465, // SSL. Con 587 cambia 'smtp_cifrado' a 'tls'.
    'smtp_cifrado' => 'ssl',
    'smtp_usuario' => 'contacto@undertactics.com',
    'smtp_clave' => 'PON-AQUI-LA-CONTRASEÑA-DEL-BUZÓN',

    // Quién firma los correos y adónde llega el aviso de cada solicitud.
    'remitente' => 'contacto@undertactics.com',
    'destino' => 'contacto@undertactics.com',

    // Páginas desde las que se acepta el envío (cabecera Origin del navegador).
    'origenes' => [
        'https://undertactics.com',
        'https://www.undertactics.com',
    ],
];
