<?php
/**
 * Copy this file to editor-config.php in the same folder.
 * password_sha256 is sha256(salt + password).
 * Or set password_hash from PHP: password_hash('your-password', PASSWORD_DEFAULT)
 * Once you can log in, the Contraseña screen can replace this file.
 */
return [
    'salt' => 'change-me',
    'password_sha256' => 'REPLACE_WITH_SHA256',
];
