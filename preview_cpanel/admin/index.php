<?php
declare(strict_types=1);

session_start();

header('X-Robots-Tag: noindex, nofollow');
header('Cache-Control: no-store');

$configFile = __DIR__ . '/editor-config.php';
$jsonFile = dirname(__DIR__) . '/site.json';

if (!is_file($configFile)) {
    http_response_code(500);
    exit('Falta admin/editor-config.php.');
}

$config = require $configFile;

function password_ok(array $config, string $password): bool
{
    $hash = $config['password_hash'] ?? '';
    if (is_string($hash) && str_starts_with($hash, '$2')) {
        return password_verify($password, $hash);
    }
    $salt = $config['salt'] ?? '';
    $digest = $config['password_sha256'] ?? '';
    if (!is_string($salt) || !is_string($digest) || $digest === '') {
        return false;
    }
    return hash_equals($digest, hash('sha256', $salt . $password));
}

$hasPassword = (isset($config['password_hash']) && is_string($config['password_hash']) && str_starts_with($config['password_hash'], '$2'))
    || (isset($config['password_sha256']) && is_string($config['password_sha256']) && $config['password_sha256'] !== '');
if (!$hasPassword) {
    http_response_code(500);
    exit('editor-config.php no tiene una contraseña configurada.');
}

if (empty($_SESSION['csrf'])) {
    $_SESSION['csrf'] = bin2hex(random_bytes(16));
}

function h(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES, 'UTF-8');
}

function collect_strings(mixed $value, string $path, array &$out): void
{
    if (is_string($value)) {
        if ($path !== '' && !str_ends_with($path, '.__component')) {
            $out[] = ['path' => $path, 'value' => $value];
        }
        return;
    }
    if (!is_array($value)) {
        return;
    }
    foreach ($value as $key => $child) {
        $next = $path === '' ? (string) $key : $path . '.' . $key;
        collect_strings($child, $next, $out);
    }
}

function set_string_path(array &$root, string $path, string $value): bool
{
    $parts = explode('.', $path);
    $node = &$root;
    $last = count($parts) - 1;
    foreach ($parts as $index => $part) {
        if (!is_array($node) || !array_key_exists($part, $node)) {
            return false;
        }
        if ($index === $last) {
            if (!is_string($node[$part])) {
                return false;
            }
            $node[$part] = $value;
            return true;
        }
        $node = &$node[$part];
    }
    return false;
}

function label_for(string $path): string
{
    $parts = explode('.', $path);
    $key = $parts[count($parts) - 1];
    $names = [
        'heading' => 'Título',
        'title' => 'Título',
        'body' => 'Texto',
        'description' => 'Descripción',
        'intro' => 'Introducción',
        'kicker' => 'Antetítulo',
        'label' => 'Etiqueta',
        'quote' => 'Cita',
        'value' => 'Valor',
        'phone' => 'Teléfono',
        'email' => 'Correo',
        'address' => 'Dirección',
        'siteName' => 'Nombre del sitio',
        'tagline' => 'Bajada',
        'footerSummary' => 'Texto del footer',
        'whatsappNumber' => 'WhatsApp',
        'whatsappMessage' => 'Mensaje de WhatsApp',
        'seoDescription' => 'Descripción SEO',
        'imageAlt' => 'Texto alternativo',
        'alt' => 'Texto alternativo',
        'imageSrc' => 'Imagen',
        'videoSrc' => 'Vídeo',
        'href' => 'Enlace',
        'text' => 'Texto',
        'variant' => 'Estilo',
        'tone' => 'Fondo de sección',
        'imageSide' => 'Lado de la imagen',
        'size' => 'Tamaño de portada',
        'placement' => 'Posición del texto',
        'columns' => 'Columnas',
    ];
    return $names[$key] ?? $key;
}

function plain_text(string $value): string
{
    $value = str_replace(['**', '||', "\r"], ['', ' ', ''], $value);
    $value = preg_replace('/\s+/u', ' ', $value) ?? $value;
    return trim($value);
}

function clip(string $value, int $max = 46): string
{
    $value = plain_text($value);
    if (function_exists('mb_strlen') && mb_strlen($value) > $max) {
        return rtrim(mb_substr($value, 0, $max - 1)) . '…';
    }
    if (strlen($value) > $max) {
        return rtrim(substr($value, 0, $max - 1)) . '…';
    }
    return $value;
}

function section_name(array $section): string
{
    foreach (['heading', 'title', 'kicker'] as $key) {
        $text = clip((string) ($section[$key] ?? ''));
        if ($text !== '') {
            return $text;
        }
    }
    $anchors = [
        'mision' => 'Misión y visión',
        'galeria' => 'Galería',
        'galeria-wide' => 'Galería amplia',
        'obras' => 'Obras',
    ];
    $anchor = (string) ($section['anchor'] ?? '');
    if (isset($anchors[$anchor])) {
        return $anchors[$anchor];
    }
    foreach (['cards', 'items'] as $list) {
        $first = $section[$list][0] ?? null;
        if (is_array($first)) {
            $text = clip((string) ($first['title'] ?? $first['label'] ?? ''), 36);
            if ($text !== '') {
                return $text;
            }
        }
    }
    $component = (string) ($section['__component'] ?? '');
    $names = [
        'sections.hero' => 'Portada',
        'sections.stat-row' => 'Cifras',
        'sections.logo-row' => 'Logos',
        'sections.feature-list' => 'Listado',
        'sections.card-grid' => 'Tarjetas',
        'sections.split' => 'Texto e imagen',
        'sections.steps' => 'Pasos',
        'sections.cta-banner' => 'Cierre',
        'sections.case-list' => 'Obras',
        'sections.testimonials' => 'Testimonios',
        'sections.media-block' => 'Imagen',
        'sections.icon-row' => 'Íconos',
    ];
    return $names[$component] ?? 'Sección';
}

function is_image_value(string $path, string $value): bool
{
    if (!str_ends_with($path, 'imageSrc') && !str_ends_with($path, 'image')) {
        return false;
    }
    return (bool) preg_match('/\.(jpe?g|png|webp|gif|svg)(\?.*)?$/i', $value);
}

function is_video_value(string $path, string $value): bool
{
    if (!preg_match('/\.(mp4|webm)(\?.*)?$/i', $value)) {
        return false;
    }
    if (str_ends_with($path, 'videoSrc') || str_ends_with($path, 'src')) {
        return true;
    }
    if (!preg_match('/^([^?]*)/', $value, $match)) {
        return false;
    }
    $pathOnly = str_replace('\\', '/', $match[1]);
    return str_starts_with($pathOnly, '/media/') || str_starts_with($pathOnly, '/brand/');
}

function media_file_kind(string $relative): ?string
{
    if (preg_match('/\.(jpe?g|png|webp|gif|svg)$/i', $relative)) {
        return 'images';
    }
    if (preg_match('/\.(mp4|webm)$/i', $relative)) {
        return 'videos';
    }
    return null;
}

function field_group(string $path): string
{
    if (preg_match('/((?:items|cards|photos|bullets|stats)\.\d+)\./', $path, $match)) {
        return $match[1];
    }
    return '';
}

function parse_field_group_id(string $groupId): ?array
{
    if (!preg_match('/^([a-zA-Z]+)\.(\d+)$/', $groupId, $match)) {
        return null;
    }
    return ['list' => $match[1], 'index' => (int) $match[2]];
}

function reorder_list_at_path(array &$root, array $pathSegments, array $order): bool
{
    if ($pathSegments === []) {
        return false;
    }
    $node = &$root;
    foreach ($pathSegments as $segment) {
        if (!is_array($node)) {
            return false;
        }
        $key = ctype_digit((string) $segment) ? (int) $segment : $segment;
        if (!array_key_exists($key, $node)) {
            return false;
        }
        $node = &$node[$key];
    }
    if (!is_array($node)) {
        return false;
    }
    $keys = array_keys($node);
    $count = count($node);
    if ($count === 0 || $keys !== range(0, $count - 1)) {
        return false;
    }
    if (count($order) !== $count) {
        return false;
    }
    $seen = [];
    $new = [];
    foreach ($order as $idx) {
        if (!is_int($idx) && !(is_string($idx) && ctype_digit($idx))) {
            return false;
        }
        $idx = (int) $idx;
        if ($idx < 0 || $idx >= $count || isset($seen[$idx])) {
            return false;
        }
        $seen[$idx] = true;
        $new[] = $node[$idx];
    }
    foreach ($new as $position => &$item) {
        if (is_array($item) && array_key_exists('index', $item) && is_string($item['index'])) {
            $item['index'] = sprintf('%02d', $position + 1);
        }
    }
    unset($item);
    $node = $new;
    return true;
}

function list_path_for_group(string $sectionPrefix, string $fieldPath, string $groupId): string
{
    $parsed = parse_field_group_id($groupId);
    if ($parsed === null) {
        return '';
    }
    $listName = $parsed['list'];
    $relative = $fieldPath;
    if ($sectionPrefix !== '' && str_starts_with($relative, $sectionPrefix . '.')) {
        $relative = substr($relative, strlen($sectionPrefix) + 1);
    }
    $needle = $groupId . '.';
    $pos = strpos($relative, $needle);
    if ($pos === false && $relative === $groupId) {
        return $listName;
    }
    if ($pos === false) {
        return $listName;
    }
    $before = $pos > 0 ? substr($relative, 0, $pos - 1) : '';
    if ($before === '') {
        return $listName;
    }
    return $before . '.' . $listName;
}

function list_path_key_is_valid(string $listPath): bool
{
    if ($listPath === '') {
        return false;
    }
    if (!preg_match('/^(?:[a-zA-Z]+|\d+)(?:\.(?:[a-zA-Z]+|\d+))*$/', $listPath)) {
        return false;
    }
    $parts = explode('.', $listPath);
    foreach ($parts as $part) {
        if ($part === '') {
            return false;
        }
        if (ctype_digit($part)) {
            continue;
        }
        if (!preg_match('/^(?:items|cards|photos|bullets|stats)$/', $part)) {
            return false;
        }
    }
    return true;
}

function same_image_ext(string $current, string $uploaded): bool
{
    $current = strtolower($current);
    $uploaded = strtolower($uploaded);
    if ($current === $uploaded) {
        return true;
    }
    $jpeg = ['jpg', 'jpeg'];
    return in_array($current, $jpeg, true) && in_array($uploaded, $jpeg, true);
}

function media_target(string $root, string $relative): ?string
{
    $relative = str_replace('\\', '/', $relative);
    $relative = ltrim($relative, '/');
    if ($relative === '' || str_contains($relative, '..')) {
        return null;
    }
    if (!preg_match('#^(media|brand)(/|$)#', $relative)) {
        return null;
    }
    if (!preg_match('/\.(jpe?g|png|webp|gif|svg|mp4|webm)$/i', $relative)) {
        return null;
    }
    $rootReal = realpath($root);
    $full = realpath($root . '/' . $relative);
    if ($rootReal === false || $full === false || !is_file($full)) {
        return null;
    }
    $prefix = $rootReal . DIRECTORY_SEPARATOR;
    if (!str_starts_with($full, $prefix)) {
        return null;
    }
    return $full;
}

function list_media(string $root, string $kind): array
{
    $pattern = $kind === 'videos' ? '/\.(mp4|webm)$/i' : '/\.(jpe?g|png|webp|gif|svg)$/i';
    $found = [];
    foreach (['media', 'brand'] as $dir) {
        $base = $root . '/' . $dir;
        if (!is_dir($base)) {
            continue;
        }
        $iterator = new RecursiveIteratorIterator(
            new RecursiveDirectoryIterator($base, FilesystemIterator::SKIP_DOTS)
        );
        foreach ($iterator as $file) {
            if (!$file->isFile()) {
                continue;
            }
            $name = $file->getFilename();
            if (!preg_match($pattern, $name)) {
                continue;
            }
            $full = $file->getPathname();
            $relative = ltrim(str_replace('\\', '/', substr($full, strlen($root))), '/');
            $found[] = [
                'rel' => $relative,
                'name' => $name,
                'folder' => str_replace('\\', '/', dirname($relative)),
                'bytes' => (int) $file->getSize(),
                'mtime' => (int) $file->getMTime(),
            ];
        }
    }
    usort($found, static fn (array $a, array $b): int => strcmp($a['rel'], $b['rel']));
    return $found;
}

function bytes_label(int $bytes): string
{
    if ($bytes < 1024) {
        return $bytes . ' B';
    }
    if ($bytes < 1048576) {
        return (string) round($bytes / 1024) . ' KB';
    }
    return (string) round($bytes / 1048576, 1) . ' MB';
}

function write_password_hash(string $configFile, string $hash): bool
{
    $php = "<?php\ndeclare(strict_types=1);\n\nreturn [\n    'password_hash' => " . var_export($hash, true) . ",\n];\n";
    $tmp = $configFile . '.tmp';
    if (file_put_contents($tmp, $php, LOCK_EX) === false) {
        return false;
    }
    return rename($tmp, $configFile);
}

const SEO_ROBOTS_MAX_BYTES = 20480;
const SEO_PRODUCTION_ORIGIN = 'https://rioclaromaquinarias.cl';

function page_public_path(string $slug): string
{
    return $slug === 'inicio' ? '/' : '/' . $slug;
}

function request_is_local_host(string $host): bool
{
    $host = strtolower($host);
    if ($host === '' || $host === 'localhost') {
        return true;
    }
    if (str_starts_with($host, '127.') || str_starts_with($host, '192.168.') || str_starts_with($host, '10.')) {
        return true;
    }
    return false;
}

function seo_site_origin(): string
{
    $host = (string) ($_SERVER['HTTP_HOST'] ?? '');
    if ($host === '' || request_is_local_host($host)) {
        return SEO_PRODUCTION_ORIGIN;
    }
    return 'https://' . $host;
}

function default_robots_txt(): string
{
    return "User-agent: *\nAllow: /\n\nSitemap: /sitemap.xml\n";
}

function robots_content_valid(string $content): ?string
{
    if (strlen($content) > SEO_ROBOTS_MAX_BYTES) {
        return 'robots.txt supera el tamaño máximo (20 KB).';
    }
    if (preg_match('/<\?(php|=)/i', $content)) {
        return 'robots.txt no puede incluir código PHP.';
    }
    if ($content !== '' && !mb_check_encoding($content, 'UTF-8')) {
        return 'robots.txt debe ser texto plano UTF-8.';
    }
    return null;
}

function generate_sitemap_xml(array $pages, string $origin): string
{
    $origin = rtrim($origin, '/');
    $urls = [];
    foreach ($pages as $page) {
        if (!is_array($page)) {
            continue;
        }
        $slug = (string) ($page['slug'] ?? '');
        if ($slug === '') {
            continue;
        }
        $path = page_public_path($slug);
        $loc = $origin . ($path === '/' ? '/' : $path);
        $urls[] = $loc;
    }
    $urls = array_values(array_unique($urls));
    sort($urls);
    $lines = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'];
    foreach ($urls as $loc) {
        $lines[] = '  <url>';
        $lines[] = '    <loc>' . htmlspecialchars($loc, ENT_XML1) . '</loc>';
        $lines[] = '  </url>';
    }
    $lines[] = '</urlset>';
    return implode("\n", $lines) . "\n";
}

function write_public_root_file(string $publicRoot, string $basename, string $content): bool
{
    if (!preg_match('/^[a-zA-Z0-9._-]+$/', $basename)) {
        return false;
    }
    $target = $publicRoot . '/' . $basename;
    $tmp = $target . '.tmp';
    if (file_put_contents($tmp, $content, LOCK_EX) === false) {
        return false;
    }
    return rename($tmp, $target);
}

function write_site_json_file(string $jsonFile, array $decoded): bool
{
    $encoded = json_encode(
        $decoded,
        JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
    );
    if ($encoded === false) {
        return false;
    }
    $tmp = $jsonFile . '.tmp';
    if (is_file($jsonFile)) {
        copy($jsonFile, $jsonFile . '.bak');
    }
    if (file_put_contents($tmp, $encoded . "\n", LOCK_EX) === false) {
        return false;
    }
    return rename($tmp, $jsonFile);
}

function media_relative_normalized(string $relative): string
{
    return str_replace('\\', '/', ltrim($relative, '/'));
}

function string_references_media_path(string $value, string $relative): bool
{
    $relative = media_relative_normalized($relative);
    $canonical = '/' . $relative;
    if (!preg_match('/^([^?]*)/', $value, $match)) {
        return false;
    }
    $path = str_replace('\\', '/', $match[1]);
    if ($path === $canonical) {
        return true;
    }
    return !str_starts_with($path, '/') && ltrim($path, '/') === $relative;
}

function update_media_path_references(mixed &$value, string $relative, string $replacement, ?string $key = null): void
{
    if (is_string($value)) {
        if ($key === '__component') {
            return;
        }
        if (string_references_media_path($value, $relative)) {
            $value = $replacement;
        }
        return;
    }
    if (!is_array($value)) {
        return;
    }
    foreach ($value as $childKey => &$child) {
        $nextKey = is_string($childKey) ? $childKey : null;
        update_media_path_references($child, $relative, $replacement, $nextKey);
    }
}

function upload_is_video(string $tmp, string $extension): bool
{
    $extension = strtolower($extension);
    if (!function_exists('finfo_open')) {
        return $extension === 'mp4' || $extension === 'webm';
    }
    $info = finfo_open(FILEINFO_MIME_TYPE);
    if ($info === false) {
        return true;
    }
    $mime = (string) finfo_file($info, $tmp);
    finfo_close($info);
    if (str_starts_with($mime, 'video/')) {
        return true;
    }
    return $extension === 'mp4' && $mime === 'application/octet-stream';
}

function same_media_ext(string $current, string $uploaded): bool
{
    $current = strtolower($current);
    $uploaded = strtolower($uploaded);
    if ($current === $uploaded) {
        return true;
    }
    $jpeg = ['jpg', 'jpeg'];
    return in_array($current, $jpeg, true) && in_array($uploaded, $jpeg, true);
}

function upload_is_image(string $tmp, string $extension): bool
{
    if ($extension === 'svg') {
        $head = file_get_contents($tmp, false, null, 0, 800);
        if (!is_string($head) || stripos($head, '<svg') === false || preg_match('/<\?(php|=)/i', $head)) {
            return false;
        }
        return true;
    }
    if (!function_exists('finfo_open')) {
        return true;
    }
    $info = finfo_open(FILEINFO_MIME_TYPE);
    if ($info === false) {
        return true;
    }
    $mime = (string) finfo_file($info, $tmp);
    finfo_close($info);
    return str_starts_with($mime, 'image/');
}

$notice = '';
$error = '';
$robotsTextOverride = null;

if (isset($_POST['logout'])) {
    $_SESSION = [];
    session_destroy();
    header('Location: /admin/');
    exit;
}

$loggedIn = !empty($_SESSION['editor_ok']);

if (!$loggedIn && isset($_POST['password'])) {
    if (password_ok($config, (string) $_POST['password'])) {
        session_regenerate_id(true);
        $_SESSION['editor_ok'] = true;
        $_SESSION['csrf'] = bin2hex(random_bytes(16));
        header('Location: /admin/');
        exit;
    }
    $error = 'Contraseña incorrecta.';
    usleep(400000);
}

$loggedIn = !empty($_SESSION['editor_ok']);

if ($loggedIn && isset($_POST['reorder_blocks'])) {
    $token = (string) ($_POST['csrf'] ?? '');
    if (!hash_equals($_SESSION['csrf'], $token)) {
        $error = 'La sesión expiró. Vuelve a intentar.';
    } elseif (!is_file($jsonFile)) {
        $error = 'No está site.json en la carpeta del sitio.';
    } else {
        $backPage = (string) ($_POST['page'] ?? '');
        $backSection = (string) ($_POST['section'] ?? '');
        $listPath = (string) ($_POST['list_path'] ?? '');
        $orderRaw = (string) ($_POST['order'] ?? '');
        $order = json_decode($orderRaw, true);
        if ($backPage === 'settings' || $backSection === '' || $backSection === 'meta') {
            $error = 'No se puede reordenar en esta vista.';
        } elseif (!list_path_key_is_valid($listPath)) {
            $error = 'Lista no válida.';
        } elseif (!is_array($order)) {
            $error = 'Orden no válido.';
        } else {
            $decoded = json_decode((string) file_get_contents($jsonFile), true);
            if (!is_array($decoded)) {
                $error = 'site.json no se pudo leer.';
            } else {
                $pageIndex = (int) $backPage;
                $sectionIndex = (int) $backSection;
                $section = $decoded['pages'][$pageIndex]['sections'][$sectionIndex] ?? null;
                if (!is_array($section)) {
                    $error = 'Sección no encontrada.';
                } elseif (!reorder_list_at_path($section, explode('.', $listPath), $order)) {
                    $error = 'No se pudo aplicar el nuevo orden.';
                } else {
                    $decoded['pages'][$pageIndex]['sections'][$sectionIndex] = $section;
                    if (!write_site_json_file($jsonFile, $decoded)) {
                        $error = 'No se pudo escribir site.json. Revisa los permisos de la carpeta.';
                    } else {
                        $_SESSION['flash_notice'] = 'Orden actualizado.';
                        header(
                            'Location: /admin/?page='
                            . rawurlencode($backPage)
                            . '&section='
                            . rawurlencode($backSection)
                        );
                        exit;
                    }
                }
            }
        }
    }
}

if ($loggedIn && isset($_POST['save'])) {
    $token = (string) ($_POST['csrf'] ?? '');
    if (!hash_equals($_SESSION['csrf'], $token)) {
        $error = 'La sesión expiró. Vuelve a guardar.';
    } elseif (!is_file($jsonFile)) {
        $error = 'No está site.json en la carpeta del sitio.';
    } else {
        $decoded = json_decode((string) file_get_contents($jsonFile), true);
        if (!is_array($decoded)) {
            $error = 'site.json no se pudo leer.';
        } else {
            $posted = $_POST['fields'] ?? [];
            if (!is_array($posted)) {
                $posted = [];
            }
            foreach ($posted as $hex => $value) {
                if (!is_string($hex) || !is_string($value)) {
                    continue;
                }
                $path = hex2bin($hex);
                if (!is_string($path) || $path === '') {
                    continue;
                }
                set_string_path($decoded, $path, $value);
            }
            $encoded = json_encode(
                $decoded,
                JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
            );
            if ($encoded === false) {
                $error = 'No se pudo guardar.';
            } else {
                $tmp = $jsonFile . '.tmp';
                if (is_file($jsonFile)) {
                    copy($jsonFile, $jsonFile . '.bak');
                }
                if (file_put_contents($tmp, $encoded . "\n", LOCK_EX) === false || !rename($tmp, $jsonFile)) {
                    $error = 'No se pudo escribir site.json. Revisa los permisos de la carpeta.';
                } else {
                    $_SESSION['flash_notice'] = 'Guardado. Recarga el sitio para ver los cambios.';
                    $backPage = (string) ($_POST['page'] ?? 'settings');
                    $backSection = (string) ($_POST['section'] ?? '');
                    header('Location: /admin/?page=' . rawurlencode($backPage) . '&section=' . rawurlencode($backSection));
                    exit;
                }
            }
        }
    }
}

if ($loggedIn && isset($_POST['reset_password'])) {
    $token = (string) ($_POST['csrf'] ?? '');
    $current = (string) ($_POST['current_password'] ?? '');
    $next = (string) ($_POST['new_password'] ?? '');
    $confirm = (string) ($_POST['confirm_password'] ?? '');
    if (!hash_equals($_SESSION['csrf'], $token)) {
        $error = 'La sesión expiró. Vuelve a intentarlo.';
    } elseif (!password_ok($config, $current)) {
        $error = 'La contraseña actual no coincide.';
        usleep(400000);
    } elseif (strlen($next) < 8) {
        $error = 'La nueva contraseña necesita al menos 8 caracteres.';
    } elseif (!hash_equals($next, $confirm)) {
        $error = 'La confirmación no coincide.';
    } else {
        $hash = password_hash($next, PASSWORD_DEFAULT);
        if ($hash === false || !write_password_hash($configFile, $hash)) {
            $error = 'No se pudo guardar la contraseña. Revisa que admin/ se pueda escribir.';
        } else {
            if (function_exists('opcache_invalidate')) {
                opcache_invalidate($configFile, true);
            }
            clearstatcache(true, $configFile);
            $config = require $configFile;
            $_SESSION['flash_notice'] = 'Contraseña actualizada.';
            header('Location: /admin/?view=password');
            exit;
        }
    }
}

if ($loggedIn && isset($_POST['replace_media'])) {
    $token = (string) ($_POST['csrf'] ?? '');
    $relative = (string) ($_POST['path'] ?? '');
    $publicRoot = dirname(__DIR__);
    $target = media_target($publicRoot, $relative);
    $fileKind = media_file_kind(media_relative_normalized($relative));
    $upload = $_FILES['file'] ?? null;
    $isVideo = $fileKind === 'videos';
    $mediaLabel = $isVideo ? 'vídeo' : 'imagen';
    $maxBytes = $isVideo ? 80 * 1024 * 1024 : 15 * 1024 * 1024;
    $maxLabel = $isVideo ? '80 MB' : '15 MB';
    $redirectKind = $isVideo ? 'videos' : 'images';
    if (!hash_equals($_SESSION['csrf'], $token)) {
        $error = 'La sesión expiró. Vuelve a intentarlo.';
    } elseif ($target === null || $fileKind === null) {
        $error = 'Ese archivo no se puede reemplazar.';
    } elseif (!is_array($upload)) {
        $error = 'No llegó el archivo. Elige un ' . $mediaLabel . ' y vuelve a subirlo.';
    } elseif (in_array((int) ($upload['error'] ?? UPLOAD_ERR_NO_FILE), [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true)) {
        $error = 'El ' . $mediaLabel . ' es demasiado grande para el servidor (revisa upload_max_filesize y post_max_size en PHP).';
    } elseif ((int) ($upload['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        $error = 'No llegó el archivo. Elige un ' . $mediaLabel . ' y vuelve a subirlo.';
    } elseif ((int) $upload['size'] > $maxBytes) {
        $error = 'El ' . $mediaLabel . ' supera ' . $maxLabel . '.';
    } else {
        $currentExt = strtolower((string) pathinfo($target, PATHINFO_EXTENSION));
        $uploadedExt = strtolower((string) pathinfo((string) $upload['name'], PATHINFO_EXTENSION));
        $tmpName = (string) $upload['tmp_name'];
        if (!same_media_ext($currentExt, $uploadedExt)) {
            $error = 'Sube un .' . $currentExt . ' para conservar el nombre del archivo.';
        } elseif (!is_uploaded_file($tmpName)) {
            $error = 'El archivo no es un ' . $mediaLabel . ' válido.';
        } elseif ($isVideo ? !upload_is_video($tmpName, $currentExt) : !upload_is_image($tmpName, $currentExt)) {
            $error = 'El archivo no es un ' . $mediaLabel . ' válido.';
        } else {
            $staging = $target . '.upload';
            if (!move_uploaded_file($tmpName, $staging) || !rename($staging, $target)) {
                @unlink($staging);
                $error = 'No se pudo reemplazar el ' . $mediaLabel . '. Revisa los permisos de la carpeta.';
            } else {
                clearstatcache(true, $target);
                $mtime = (int) filemtime($target);
                $relativeNorm = media_relative_normalized($relative);
                $replacement = '/' . $relativeNorm . '?v=' . $mtime;
                if (!is_file($jsonFile)) {
                    $error = 'El ' . $mediaLabel . ' se reemplazó, pero no está site.json para actualizar las referencias.';
                } else {
                    $decoded = json_decode((string) file_get_contents($jsonFile), true);
                    if (!is_array($decoded)) {
                        $error = 'El ' . $mediaLabel . ' se reemplazó, pero site.json no se pudo leer.';
                    } else {
                        update_media_path_references($decoded, $relativeNorm, $replacement);
                        if (!write_site_json_file($jsonFile, $decoded)) {
                            $error = 'El ' . $mediaLabel . ' se reemplazó en el servidor, pero no se pudo actualizar site.json. Revisa los permisos de la carpeta.';
                        } else {
                            $_SESSION['flash_notice'] = $isVideo
                                ? 'Vídeo reemplazado. Las páginas que lo usan lo verán al recargar el sitio.'
                                : 'Imagen reemplazada. Las páginas que la usan la verán al recargar el sitio.';
                            header('Location: /admin/?view=media&kind=' . rawurlencode($redirectKind));
                            exit;
                        }
                    }
                }
            }
        }
    }
}

if ($loggedIn && isset($_POST['save_seo'])) {
    $token = (string) ($_POST['csrf'] ?? '');
    if (!hash_equals($_SESSION['csrf'], $token)) {
        $error = 'La sesión expiró. Vuelve a guardar.';
    } elseif (!is_file($jsonFile)) {
        $error = 'No está site.json en la carpeta del sitio.';
    } else {
        $decoded = json_decode((string) file_get_contents($jsonFile), true);
        if (!is_array($decoded)) {
            $error = 'site.json no se pudo leer.';
        } else {
            $seoFields = $_POST['seo'] ?? [];
            if (!is_array($seoFields)) {
                $seoFields = [];
            }
            foreach ($seoFields as $index => $row) {
                if (!is_array($row) || !is_numeric($index)) {
                    continue;
                }
                $i = (int) $index;
                if (!isset($decoded['pages'][$i]) || !is_array($decoded['pages'][$i])) {
                    continue;
                }
                if (isset($row['title']) && is_string($row['title'])) {
                    $decoded['pages'][$i]['title'] = $row['title'];
                }
                if (isset($row['seoDescription']) && is_string($row['seoDescription'])) {
                    $decoded['pages'][$i]['seoDescription'] = $row['seoDescription'];
                }
            }
            $encoded = json_encode(
                $decoded,
                JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
            );
            if ($encoded === false) {
                $error = 'No se pudo guardar.';
            } else {
                $tmp = $jsonFile . '.tmp';
                if (is_file($jsonFile)) {
                    copy($jsonFile, $jsonFile . '.bak');
                }
                if (file_put_contents($tmp, $encoded . "\n", LOCK_EX) === false || !rename($tmp, $jsonFile)) {
                    $error = 'No se pudo escribir site.json. Revisa los permisos de la carpeta.';
                } else {
                    $_SESSION['flash_notice'] = 'SEO de páginas guardado. Recarga el sitio para ver los cambios en HTML ya publicado.';
                    header('Location: /admin/?view=seo');
                    exit;
                }
            }
        }
    }
}

if ($loggedIn && isset($_POST['save_robots'])) {
    $token = (string) ($_POST['csrf'] ?? '');
    $publicRoot = dirname(__DIR__);
    $content = (string) ($_POST['robots'] ?? '');
    if (!hash_equals($_SESSION['csrf'], $token)) {
        $error = 'La sesión expiró. Vuelve a guardar.';
    } elseif (($reason = robots_content_valid($content)) !== null) {
        $error = $reason;
        $robotsTextOverride = $content;
    } elseif (!write_public_root_file($publicRoot, 'robots.txt', $content)) {
        $error = 'No se pudo escribir robots.txt. Revisa los permisos de la carpeta del sitio.';
    } else {
        $_SESSION['flash_notice'] = 'robots.txt guardado.';
        header('Location: /admin/?view=seo');
        exit;
    }
}

if ($loggedIn && isset($_POST['regenerate_sitemap'])) {
    $token = (string) ($_POST['csrf'] ?? '');
    $publicRoot = dirname(__DIR__);
    if (!hash_equals($_SESSION['csrf'], $token)) {
        $error = 'La sesión expiró. Vuelve a intentarlo.';
    } elseif (!is_file($jsonFile)) {
        $error = 'No está site.json en la carpeta del sitio.';
    } else {
        $decoded = json_decode((string) file_get_contents($jsonFile), true);
        if (!is_array($decoded)) {
            $error = 'site.json no se pudo leer.';
        } else {
            $xml = generate_sitemap_xml($decoded['pages'] ?? [], seo_site_origin());
            if (!write_public_root_file($publicRoot, 'sitemap.xml', $xml)) {
                $error = 'No se pudo escribir sitemap.xml. Revisa los permisos de la carpeta del sitio.';
            } else {
                $_SESSION['flash_notice'] = 'sitemap.xml regenerado desde las páginas de site.json.';
                header('Location: /admin/?view=seo');
                exit;
            }
        }
    }
}

if (!empty($_SESSION['flash_notice'])) {
    $notice = (string) $_SESSION['flash_notice'];
    unset($_SESSION['flash_notice']);
}

$siteTabs = [
    'marca' => 'Marca',
    'contacto' => 'Contacto',
    'menu' => 'Menú',
    'enlaces' => 'Servicios del menú',
    'redes' => 'Redes',
];

$data = null;
$pageTabs = [];
$sectionTabs = [];
$fields = [];
$mediaItems = [];
$mediaKind = (string) ($_GET['kind'] ?? 'images');
if (!in_array($mediaKind, ['images', 'videos'], true)) {
    $mediaKind = 'images';
}
$view = (string) ($_POST['view'] ?? $_GET['view'] ?? 'content');
if (!in_array($view, ['content', 'media', 'password', 'seo', 'styles'], true)) {
    $view = 'content';
}
$publicRoot = dirname(__DIR__);
$robotsPath = $publicRoot . '/robots.txt';
$sitemapPath = $publicRoot . '/sitemap.xml';
$robotsText = $robotsTextOverride ?? (is_file($robotsPath) ? (string) file_get_contents($robotsPath) : default_robots_txt());
$sitemapPreview = '';
$seoPages = [];
$pageKey = (string) ($_POST['page'] ?? $_GET['page'] ?? 'settings');
$sectionKey = (string) ($_POST['section'] ?? $_GET['section'] ?? '');

if ($loggedIn && is_file($jsonFile)) {
    $decodedSite = json_decode((string) file_get_contents($jsonFile), true);
    if (is_array($decodedSite)) {
        $data = $decodedSite;
        foreach (($data['pages'] ?? []) as $index => $page) {
            if (is_array($page)) {
                $pageTabs[(string) $index] = (string) ($page['title'] ?? 'Página ' . ($index + 1));
                $slug = (string) ($page['slug'] ?? '');
                $seoPages[] = [
                    'index' => (int) $index,
                    'title' => (string) ($page['title'] ?? ''),
                    'slug' => $slug,
                    'path' => page_public_path($slug),
                    'seoDescription' => (string) ($page['seoDescription'] ?? ''),
                ];
            }
        }
    }
}

$sitemapPreview = is_file($sitemapPath)
    ? (string) file_get_contents($sitemapPath)
    : generate_sitemap_xml(is_array($data) ? ($data['pages'] ?? []) : [], seo_site_origin());

if ($pageKey !== 'settings' && !isset($pageTabs[$pageKey])) {
    $pageKey = 'settings';
}

if ($pageKey === 'settings') {
    $sectionTabs = $siteTabs;
    if (!isset($sectionTabs[$sectionKey])) {
        $sectionKey = 'marca';
    }
} elseif (is_array($data)) {
    $page = $data['pages'][(int) $pageKey] ?? [];
    $sectionTabs = ['meta' => 'Datos de la página'];
    $seen = [];
    foreach (($page['sections'] ?? []) as $index => $section) {
        if (!is_array($section)) {
            continue;
        }
        $name = section_name($section);
        $seen[$name] = ($seen[$name] ?? 0) + 1;
        if ($seen[$name] > 1) {
            $name .= ' (' . $seen[$name] . ')';
        }
        $sectionTabs[(string) $index] = $name;
    }
    if (!isset($sectionTabs[$sectionKey])) {
        $sectionKey = 'meta';
    }
} else {
    $sectionTabs = [];
    $sectionKey = '';
}

if (is_array($data)) {
    if ($pageKey === 'settings') {
        $all = [];
        collect_strings($data['settings'] ?? [], 'settings', $all);
        foreach ($all as $field) {
            $path = $field['path'];
            $bucket = 'marca';
            if (preg_match('/^settings\.(phone|email|address|whatsapp)/', $path)) {
                $bucket = 'contacto';
            } elseif (str_starts_with($path, 'settings.navItems')) {
                $bucket = 'menu';
            } elseif (str_starts_with($path, 'settings.serviceLinks')) {
                $bucket = 'enlaces';
            } elseif (str_starts_with($path, 'settings.socialLinks')) {
                $bucket = 'redes';
            }
            if ($bucket === $sectionKey) {
                $fields[] = $field;
            }
        }
    } else {
        $page = $data['pages'][(int) $pageKey];
        if ($sectionKey === 'meta') {
            // Título, slug y SEO se editan en la vista SEO.
        } elseif (isset($page['sections'][(int) $sectionKey]) && is_array($page['sections'][(int) $sectionKey])) {
            collect_strings(
                $page['sections'][(int) $sectionKey],
                'pages.' . $pageKey . '.sections.' . $sectionKey,
                $fields
            );
        }
    }
}

$fieldGroups = [];
foreach ($fields as $field) {
    $fieldGroups[field_group($field['path'])][] = $field;
}

$listGroupCounts = [];
foreach (array_keys($fieldGroups) as $groupId) {
    $parsed = parse_field_group_id($groupId);
    if ($parsed !== null) {
        $listGroupCounts[$parsed['list']] = ($listGroupCounts[$parsed['list']] ?? 0) + 1;
    }
}

$sectionFieldPrefix = '';
if ($pageKey !== 'settings' && $sectionKey !== '' && $sectionKey !== 'meta') {
    $sectionFieldPrefix = 'pages.' . $pageKey . '.sections.' . $sectionKey;
}

$canReorderBlocks = $loggedIn
    && $view === 'content'
    && $pageKey !== 'settings'
    && $sectionKey !== ''
    && $sectionKey !== 'meta';

$mediaUses = [];
if ($loggedIn && $view === 'media') {
    $mediaItems = list_media(dirname(__DIR__), $mediaKind);
    $blob = is_array($data) ? (string) json_encode($data) : '';
    foreach ($mediaItems as $item) {
        $mediaUses[$item['rel']] = $blob === '' ? 0 : substr_count($blob, '/' . $item['rel']);
    }
}

$mediaGroups = [];
foreach ($mediaItems as $item) {
    $mediaGroups[$item['folder']][] = $item;
}

function path_last_key(string $path): string
{
    $parts = explode('.', $path);
    return $parts[count($parts) - 1];
}

/** @return list<string>|null */
function field_enum_options(string $path, ?string $sectionComponent): ?array
{
    $key = path_last_key($path);
    if ($key === 'tone') {
        return ['light', 'navy', 'warm', 'grafito'];
    }
    if ($key === 'imageSide') {
        return ['left', 'right'];
    }
    if ($key === 'size') {
        return ['full', 'default', 'tall', 'lead'];
    }
    if ($key === 'placement') {
        return ['center', 'end'];
    }
    if ($key === 'columns') {
        if ($sectionComponent === 'sections.steps') {
            return ['2', '3'];
        }
        return ['2', '3', '6'];
    }
    if ($key === 'variant') {
        if (preg_match('/\.(cta|secondaryCta|primaryCta)\.variant$/', $path) === 1 || $path === 'settings.primaryCta.variant') {
            return ['primary', 'secondary', 'ghost', 'inverse', 'navy', 'lima', 'link'];
        }
        if (preg_match('/\.cards\.\d+\.variant$/', $path) === 1) {
            return ['photo', 'overlay', 'icon', 'content', 'machine', 'panel'];
        }
        if ($sectionComponent === 'sections.stat-row') {
            return ['display', 'metric'];
        }
        if ($sectionComponent === 'sections.feature-list') {
            return ['rows', 'chips'];
        }
        return null;
    }
    return null;
}

function field_enum_chip_kind(string $path, ?string $sectionComponent): ?string
{
    $key = path_last_key($path);
    if ($key === 'tone') {
        return 'tone';
    }
    if ($key === 'variant') {
        if (preg_match('/\.(cta|secondaryCta|primaryCta)\.variant$/', $path) === 1 || $path === 'settings.primaryCta.variant') {
            return 'button';
        }
    }
    return null;
}

function enum_swatch_class(string $kind, string $value): string
{
    $prefix = $kind === 'tone' ? 'color-swatch--tone-' : 'color-swatch--btn-';
    $known = $kind === 'tone'
        ? ['light', 'navy', 'warm', 'grafito']
        : ['primary', 'secondary', 'ghost', 'inverse', 'navy', 'lima', 'link'];
    if (in_array($value, $known, true)) {
        return $prefix . $value;
    }
    return 'color-swatch--unknown';
}

/** @param list<string> $options */
function render_enum_chip_picker(string $fieldName, string $value, array $options, string $kind): void
{
    $choices = $options;
    if ($value !== '' && !in_array($value, $choices, true)) {
        array_unshift($choices, $value);
    }
    echo '<div class="chip-picker" data-chip-picker>';
    echo '<input type="hidden" name="', h($fieldName), '" value="', h($value), '">';
    echo '<div class="chip-picker-options" role="radiogroup">';
    foreach ($choices as $choice) {
        $selected = $choice === $value;
        $swatch = enum_swatch_class($kind, $choice);
        echo '<button type="button" class="chip-option', $selected ? ' is-selected' : '', '" data-chip-value="', h($choice), '" aria-pressed="', $selected ? 'true' : 'false', '">';
        echo '<span class="color-swatch ', h($swatch), '" aria-hidden="true"></span>';
        echo '<span class="chip-label">', h($choice), '</span>';
        echo '</button>';
    }
    echo '</div></div>';
}

function group_heading(array $groupFields, string $groupId): string
{
    foreach ($groupFields as $field) {
        if (preg_match('/\.(title|label|quote|imageAlt|alt)$/', $field['path'])) {
            $text = clip((string) $field['value'], 64);
            if ($text !== '') {
                return $text;
            }
        }
    }
    if (str_contains($groupId, 'cards')) {
        return 'Tarjeta';
    }
    if (str_contains($groupId, 'photos')) {
        return 'Foto';
    }
    if (str_contains($groupId, 'items')) {
        return 'Elemento';
    }
    return 'Contenido';
}
?>
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Editor · Río Claro</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Inter:wght@400;500;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="admin.css">
</head>
<body class="<?= $loggedIn ? 'shell' : 'guest' ?>">
<?php if (!$loggedIn): ?>
<header class="top">
  <a href="/"><img src="/brand/logo-light.png" alt="Río Claro Maquinarias"></a>
</header>
<main>
  <form class="login" method="post">
    <h1>Editor de contenido</h1>
    <p class="lead">Los cambios se guardan en el sitio y se ven al recargar.</p>
    <?php if ($error): ?><p class="error"><?= h($error) ?></p><?php endif; ?>
    <div class="field">
      <label for="password">Contraseña</label>
      <input id="password" name="password" type="password" autocomplete="current-password" required>
    </div>
    <button class="primary" type="submit">Entrar</button>
  </form>
</main>
<?php else: ?>
<aside class="side">
  <a class="side-brand" href="/admin/"><img src="/brand/logo-light.png" alt="Río Claro Maquinarias"></a>
  <nav aria-label="Editor">
    <?php
      $menu = ['settings' => 'Sitio'] + $pageTabs;
      $openPage = $view === 'content' ? $pageKey : '';
    ?>
    <?php foreach ($menu as $index => $title): ?>
      <?php
        $isOpen = $openPage === (string) $index;
        $href = (string) $index === 'settings'
            ? '/admin/?page=settings&section=marca'
            : '/admin/?page=' . rawurlencode((string) $index) . '&section=meta';
      ?>
      <a class="<?= $isOpen ? 'active' : '' ?>" href="<?= h($href) ?>"><?= h($title) ?></a>
      <?php if ($isOpen): ?>
        <div class="submenu">
          <?php foreach ($sectionTabs as $sectionIndex => $sectionTitle): ?>
            <a class="<?= $sectionKey === (string) $sectionIndex ? 'active' : '' ?>" href="/admin/?page=<?= h((string) $index) ?>&section=<?= h((string) $sectionIndex) ?>"><?= h($sectionTitle) ?></a>
          <?php endforeach; ?>
        </div>
      <?php endif; ?>
    <?php endforeach; ?>
    <div class="tools">
      <a class="<?= $view === 'media' ? 'active' : '' ?>" href="/admin/?view=media">Medios</a>
      <a class="<?= $view === 'styles' ? 'active' : '' ?>" href="/admin/?view=styles">Estilos</a>
      <a class="<?= $view === 'seo' ? 'active' : '' ?>" href="/admin/?view=seo">SEO</a>
      <a class="<?= $view === 'password' ? 'active' : '' ?>" href="/admin/?view=password">Contraseña</a>
      <a href="/">Ver sitio</a>
      <form method="post"><button class="nav-link" name="logout" value="1" type="submit">Salir</button></form>
    </div>
  </nav>
</aside>
<main class="workspace">
  <?php if ($notice): ?><p class="notice"><?= h($notice) ?></p><?php endif; ?>
  <?php if ($error): ?><p class="error"><?= h($error) ?></p><?php endif; ?>
  <?php if ($view === 'password'): ?>
    <h1>Contraseña</h1>
    <p class="lead">Cambia la clave de este editor. La sesión actual sigue abierta.</p>
    <form class="panel" method="post" action="/admin/?view=password">
      <input type="hidden" name="csrf" value="<?= h($_SESSION['csrf']) ?>">
      <input type="hidden" name="view" value="password">
      <div class="field">
        <label for="current_password">Contraseña actual</label>
        <input id="current_password" name="current_password" type="password" autocomplete="current-password" required>
      </div>
      <div class="field">
        <label for="new_password">Nueva contraseña</label>
        <input id="new_password" name="new_password" type="password" autocomplete="new-password" minlength="8" required>
      </div>
      <div class="field">
        <label for="confirm_password">Confirmar</label>
        <input id="confirm_password" name="confirm_password" type="password" autocomplete="new-password" minlength="8" required>
      </div>
      <button class="primary" name="reset_password" value="1" type="submit">Actualizar</button>
    </form>
  <?php elseif ($view === 'seo'): ?>
    <h1>SEO</h1>
    <p class="lead">Títulos y descripciones para buscadores, más robots.txt y sitemap.xml en la raíz del sitio.</p>
    <section class="seo-block">
      <h2>Valores por defecto al compilar</h2>
      <p class="muted">El nombre del sitio se edita en Sitio · Marca. La descripción global del layout (páginas sin meta propia) es: «Movimiento de tierra, infraestructura y arriendo de maquinaria pesada en La Araucanía.» — solo cambia al volver a exportar el sitio estático.</p>
      <p class="muted">La portada (<code>/</code>) puede llevar meta fija en el HTML exportado; las demás rutas usan <code>site.json</code>. Tras cambiar SEO aquí, conviene volver a generar el export si necesitas que el HTML refleje todo.</p>
    </section>
    <form class="seo-block" method="post" action="/admin/?view=seo">
      <input type="hidden" name="csrf" value="<?= h($_SESSION['csrf']) ?>">
      <input type="hidden" name="view" value="seo">
      <h2>Páginas</h2>
      <p class="muted">El slug identifica la URL publicada; no lo cambies aquí (rompería enlaces). <code>inicio</code> es la ruta <code>/</code>.</p>
      <?php if (!$seoPages): ?>
        <p class="error">No hay páginas en site.json.</p>
      <?php endif; ?>
      <?php foreach ($seoPages as $seoPage): ?>
        <article class="seo-page">
          <h3><?= h($seoPage['title'] !== '' ? $seoPage['title'] : 'Página ' . ($seoPage['index'] + 1)) ?></h3>
          <p class="muted">Ruta pública: <strong><?= h($seoPage['path']) ?></strong> · slug: <code><?= h($seoPage['slug']) ?></code></p>
          <div class="field">
            <label for="seo-title-<?= h((string) $seoPage['index']) ?>">Título (pestaña y resultados)</label>
            <input id="seo-title-<?= h((string) $seoPage['index']) ?>" type="text" name="seo[<?= h((string) $seoPage['index']) ?>][title]" value="<?= h($seoPage['title']) ?>">
          </div>
          <div class="field">
            <label for="seo-desc-<?= h((string) $seoPage['index']) ?>">Descripción SEO</label>
            <textarea id="seo-desc-<?= h((string) $seoPage['index']) ?>" name="seo[<?= h((string) $seoPage['index']) ?>][seoDescription]" rows="3"><?= h($seoPage['seoDescription']) ?></textarea>
          </div>
        </article>
      <?php endforeach; ?>
      <?php if ($seoPages): ?>
        <div class="seo-actions"><button class="primary" name="save_seo" value="1" type="submit">Guardar páginas</button></div>
      <?php endif; ?>
    </form>
    <form class="seo-block" method="post" action="/admin/?view=seo">
      <input type="hidden" name="csrf" value="<?= h($_SESSION['csrf']) ?>">
      <input type="hidden" name="view" value="seo">
      <h2>robots.txt</h2>
      <p class="muted">Archivo en la raíz del sitio (misma carpeta que site.json). Texto plano, máx. 20 KB.</p>
      <div class="field">
        <label for="robots">Contenido</label>
        <textarea id="robots" name="robots" rows="6" spellcheck="false"><?= h($robotsText) ?></textarea>
      </div>
      <div class="seo-actions"><button class="primary" name="save_robots" value="1" type="submit">Guardar robots.txt</button></div>
    </form>
    <section class="seo-block">
      <h2>sitemap.xml</h2>
      <p class="muted">Se genera desde las páginas de site.json. Origen usado al regenerar: <code><?= h(seo_site_origin()) ?></code></p>
      <form method="post" action="/admin/?view=seo" class="seo-actions">
        <input type="hidden" name="csrf" value="<?= h($_SESSION['csrf']) ?>">
        <input type="hidden" name="view" value="seo">
        <button class="primary" name="regenerate_sitemap" value="1" type="submit">Regenerar sitemap</button>
      </form>
      <?php if (is_file($sitemapPath)): ?>
        <p class="muted">Archivo actual en el servidor:</p>
      <?php else: ?>
        <p class="muted">Aún no hay sitemap.xml guardado. Vista previa según site.json:</p>
      <?php endif; ?>
      <pre class="code" aria-label="sitemap.xml"><?= h($sitemapPreview) ?></pre>
    </section>
  <?php elseif ($view === 'media'): ?>
    <h1>Medios</h1>
    <p class="lead">Reemplaza un archivo con otro del mismo formato. Se guarda con el mismo nombre, así que las páginas que ya lo usan no cambian.</p>
    <nav class="media-tabs" aria-label="Tipo de medio">
      <a class="<?= $mediaKind === 'images' ? 'active' : '' ?>" href="/admin/?view=media&amp;kind=images">Imágenes</a>
      <a class="<?= $mediaKind === 'videos' ? 'active' : '' ?>" href="/admin/?view=media&amp;kind=videos">Vídeos</a>
    </nav>
    <div class="field filter">
      <label for="media-filter">Buscar</label>
      <input id="media-filter" type="search" placeholder="Nombre o carpeta">
    </div>
    <?php if (!$mediaGroups): ?>
      <p class="error"><?= $mediaKind === 'videos' ? 'No hay vídeos en media/ ni brand/.' : 'No hay imágenes en media/ ni brand/.' ?></p>
    <?php endif; ?>
    <?php foreach ($mediaGroups as $folder => $group): ?>
      <section class="folder" data-folder>
        <h2><?= h($folder) ?></h2>
        <div class="gallery">
          <?php foreach ($group as $item): ?>
            <?php $ext = strtolower((string) pathinfo($item['name'], PATHINFO_EXTENSION)); ?>
            <article class="card" data-media="<?= h(strtolower($item['rel'])) ?>">
              <?php if ($mediaKind === 'videos'): ?>
                <video class="gallery-preview" muted playsinline preload="metadata" controls src="/<?= h($item['rel']) ?>?v=<?= h((string) $item['mtime']) ?>"></video>
              <?php else: ?>
                <img src="/<?= h($item['rel']) ?>?v=<?= h((string) $item['mtime']) ?>" alt="">
              <?php endif; ?>
              <p><?= h($item['name']) ?></p>
              <p class="meta"><?= h(bytes_label((int) $item['bytes'])) ?><?php if (($mediaUses[$item['rel']] ?? 0) > 0): ?> · usado en el sitio<?php endif; ?></p>
              <form method="post" enctype="multipart/form-data" action="/admin/?view=media&amp;kind=<?= h($mediaKind) ?>">
                <input type="hidden" name="csrf" value="<?= h($_SESSION['csrf']) ?>">
                <input type="hidden" name="view" value="media">
                <input type="hidden" name="path" value="<?= h($item['rel']) ?>">
                <input type="file" name="file" accept=".<?= h($ext === 'jpeg' ? 'jpg,.jpeg' : $ext) ?>" required>
                <button class="primary" name="replace_media" value="1" type="submit">Reemplazar</button>
              </form>
            </article>
          <?php endforeach; ?>
        </div>
      </section>
    <?php endforeach; ?>
    <script>
      document.getElementById('media-filter').addEventListener('input', function () {
        var query = this.value.toLowerCase().trim();
        document.querySelectorAll('[data-media]').forEach(function (card) {
          card.hidden = query !== '' && card.getAttribute('data-media').indexOf(query) === -1;
        });
        document.querySelectorAll('[data-folder]').forEach(function (folder) {
          folder.hidden = !folder.querySelector('[data-media]:not([hidden])');
        });
      });
    </script>
  <?php elseif ($view === 'styles'): ?>
    <h1>Estilos</h1>
    <p class="lead">Guía visual de los valores que puedes elegir al editar secciones. Copia el código tal cual en el campo correspondiente.</p>
    <section class="styles-block">
      <h2>Botones (enlaces de acción)</h2>
      <p class="muted">Campo <code>variant</code> en CTAs (<code>cta</code>, <code>secondaryCta</code>, etc.).</p>
      <div class="style-grid">
        <article class="style-card">
          <div class="style-sample">
            <span class="color-swatch color-swatch--btn-primary" aria-hidden="true"></span>
            <span class="demo-btn demo-primary" role="presentation">Cotizar</span>
          </div>
          <p><code>primary</code></p>
          <p class="style-hint">Acción principal; naranjo de marca sobre fondos claros.</p>
        </article>
        <article class="style-card">
          <div class="style-sample">
            <span class="color-swatch color-swatch--btn-navy" aria-hidden="true"></span>
            <span class="demo-btn demo-navy" role="presentation">Explorar</span>
          </div>
          <p><code>navy</code></p>
          <p class="style-hint">Acción secundaria fuerte; úsalo como contraste en portadas claras.</p>
        </article>
        <article class="style-card">
          <div class="style-sample">
            <span class="color-swatch color-swatch--btn-lima" aria-hidden="true"></span>
            <span class="demo-btn demo-lima" role="presentation">Servicios</span>
          </div>
          <p><code>lima</code></p>
          <p class="style-hint">Destaca ofertas o cierres en bloques azul marino.</p>
        </article>
        <article class="style-card style-card--dark">
          <div class="style-sample">
            <span class="color-swatch color-swatch--btn-secondary" aria-hidden="true"></span>
            <span class="demo-btn demo-secondary" role="presentation">Secundario</span>
          </div>
          <p><code>secondary</code></p>
          <p class="style-hint">Borde blanco; para fondos oscuros o sobre foto con scrim.</p>
        </article>
        <article class="style-card">
          <div class="style-sample">
            <span class="color-swatch color-swatch--btn-ghost" aria-hidden="true"></span>
            <span class="demo-btn demo-ghost" role="presentation">Conoce más</span>
          </div>
          <p><code>ghost</code></p>
          <p class="style-hint">Contorno azul; acción terciaria en fondos claros.</p>
        </article>
        <article class="style-card style-card--dark">
          <div class="style-sample">
            <span class="color-swatch color-swatch--btn-inverse" aria-hidden="true"></span>
            <span class="demo-btn demo-inverse" role="presentation">Inverse</span>
          </div>
          <p><code>inverse</code></p>
          <p class="style-hint">Fondo blanco sobre secciones o fotos oscuras.</p>
        </article>
        <article class="style-card">
          <div class="style-sample">
            <span class="color-swatch color-swatch--btn-link" aria-hidden="true"></span>
            <span class="demo-btn demo-link" role="presentation">Enlace</span>
          </div>
          <p><code>link</code></p>
          <p class="style-hint">Texto con flecha, sin caja; enlaces auxiliares junto al botón principal.</p>
        </article>
      </div>
    </section>
    <section class="styles-block">
      <h2>Fondos de sección</h2>
      <p class="muted">Campo <code>tone</code> en bloques con Section (tarjetas, texto, cierre, etc.).</p>
      <div class="style-grid">
        <article class="style-card">
          <span class="color-swatch color-swatch--lg color-swatch--tone-light" aria-hidden="true"></span>
          <p><code>light</code></p>
          <p class="style-hint">Fondo blanco crema; la opción más usada para contenido general.</p>
        </article>
        <article class="style-card">
          <span class="color-swatch color-swatch--lg color-swatch--tone-navy" aria-hidden="true"></span>
          <p><code>navy</code></p>
          <p class="style-hint">Azul institucional; texto claro y CTAs naranjo o lima.</p>
        </article>
        <article class="style-card">
          <span class="color-swatch color-swatch--lg color-swatch--tone-warm" aria-hidden="true"></span>
          <p><code>warm</code></p>
          <p class="style-hint">Gris cálido; separa bloques sin llegar al azul marino.</p>
        </article>
        <article class="style-card">
          <span class="color-swatch color-swatch--lg color-swatch--tone-grafito" aria-hidden="true"></span>
          <p><code>grafito</code></p>
          <p class="style-hint">Fondo casi negro; impacto alto en franjas breves.</p>
        </article>
      </div>
    </section>
    <section class="styles-block">
      <h2>Tarjetas</h2>
      <p class="muted">Campo <code>variant</code> dentro de cada entrada en <code>cards</code>.</p>
      <div class="style-grid style-grid--compact">
        <article class="style-card style-card--mini">
          <p><code>content</code></p>
          <p class="style-hint">Título y texto; tarjetas informativas sin foto dominante.</p>
        </article>
        <article class="style-card style-card--mini">
          <p><code>panel</code></p>
          <p class="style-hint">Panel con borde; beneficios o pasos en grilla.</p>
        </article>
        <article class="style-card style-card--mini">
          <p><code>machine</code></p>
          <p class="style-hint">Ficha de equipo con imagen y especificaciones.</p>
        </article>
        <article class="style-card style-card--mini">
          <p><code>overlay</code></p>
          <p class="style-hint">Foto a pantalla con texto encima; galerías e industrias.</p>
        </article>
        <article class="style-card style-card--mini">
          <p><code>photo</code></p>
          <p class="style-hint">Imagen destacada con pie; casos visuales simples.</p>
        </article>
        <article class="style-card style-card--mini">
          <p><code>icon</code></p>
          <p class="style-hint">Ícono arriba del título; listados cortos de servicios.</p>
        </article>
      </div>
    </section>
    <section class="styles-block">
      <h2>Portada (hero)</h2>
      <p class="muted">Campos <code>size</code> y <code>placement</code> en la sección tipo portada.</p>
      <div class="style-grid style-grid--compact">
        <article class="style-card style-card--mini">
          <p><code>default</code> · tamaño</p>
          <p class="style-hint">Altura estándar de cabecera interior.</p>
        </article>
        <article class="style-card style-card--mini">
          <p><code>lead</code> · tamaño</p>
          <p class="style-hint">Más baja; páginas secundarias con mensaje corto.</p>
        </article>
        <article class="style-card style-card--mini">
          <p><code>tall</code> · tamaño</p>
          <p class="style-hint">Más alta; portadas con mucho aire y video o foto.</p>
        </article>
        <article class="style-card style-card--mini">
          <p><code>full</code> · tamaño</p>
          <p class="style-hint">Pantalla completa; solo en casos especiales.</p>
        </article>
        <article class="style-card style-card--mini">
          <p><code>center</code> · posición</p>
          <p class="style-hint">Título y botones centrados en la imagen.</p>
        </article>
        <article class="style-card style-card--mini">
          <p><code>end</code> · posición</p>
          <p class="style-hint">Contenido hacia abajo; deja ver más la fotografía.</p>
        </article>
      </div>
    </section>
    <section class="styles-block">
      <h2>Otros bloques</h2>
      <div class="style-grid style-grid--compact">
        <article class="style-card style-card--mini">
          <p><code>left</code> / <code>right</code> · <code>imageSide</code></p>
          <p class="style-hint">En texto + imagen, define si la foto queda a la izquierda o derecha.</p>
        </article>
        <article class="style-card style-card--mini">
          <p><code>2</code> · <code>3</code> · <code>6</code> · <code>columns</code></p>
          <p class="style-hint">Cuántas columnas en grillas de tarjetas (6 solo en flotas amplias).</p>
        </article>
        <article class="style-card style-card--mini">
          <p><code>rows</code> / <code>chips</code> · <code>variant</code></p>
          <p class="style-hint">Listado de servicios en filas o en chips compactos.</p>
        </article>
        <article class="style-card style-card--mini">
          <p><code>display</code> / <code>metric</code> · <code>variant</code></p>
          <p class="style-hint">Franja de cifras: tipografía grande o estilo métrica compacta.</p>
        </article>
      </div>
    </section>
  <?php else: ?>
    <?php
      $sectionComponent = null;
      if ($pageKey !== 'settings' && $sectionKey !== 'meta' && is_array($data)) {
          $sec = $data['pages'][(int) $pageKey]['sections'][(int) $sectionKey] ?? null;
          if (is_array($sec)) {
              $sectionComponent = (string) ($sec['__component'] ?? '');
          }
      }
    ?>
    <h1><?= h(($menu[$pageKey] ?? 'Editor') . ' · ' . ($sectionTabs[$sectionKey] ?? '')) ?></h1>
    <p class="lead">Edita esta parte y guarda. Recarga la página pública para ver el resultado.</p>
    <?php if ($pageKey !== 'settings' && $sectionKey === 'meta'): ?>
      <?php $metaPage = is_array($data) ? ($data['pages'][(int) $pageKey] ?? []) : []; ?>
      <?php $metaSlug = (string) ($metaPage['slug'] ?? ''); ?>
      <div class="panel">
        <p class="muted">Los títulos y descripciones para buscadores se editan en <a href="/admin/?view=seo">SEO</a>.</p>
        <div class="field">
          <label>Slug (solo lectura)</label>
          <div class="readonly"><code><?= h($metaSlug) ?></code> → <?= h(page_public_path($metaSlug)) ?></div>
        </div>
        <p class="muted">Cambiar el slug rompe la URL ya publicada; no está disponible en este editor.</p>
      </div>
    <?php elseif (!$fields): ?>
      <p class="error">Esta parte no tiene textos editables.</p>
    <?php else: ?>
      <?php if ($canReorderBlocks): ?>
        <form id="reorder-blocks-form" class="reorder-form" method="post" action="/admin/?page=<?= h($pageKey) ?>&section=<?= h($sectionKey) ?>" hidden>
          <input type="hidden" name="csrf" value="<?= h($_SESSION['csrf']) ?>">
          <input type="hidden" name="page" value="<?= h($pageKey) ?>">
          <input type="hidden" name="section" value="<?= h($sectionKey) ?>">
          <input type="hidden" name="reorder_blocks" value="1">
          <input type="hidden" name="list_path" value="">
          <input type="hidden" name="order" value="">
        </form>
      <?php endif; ?>
      <form method="post" action="/admin/?page=<?= h($pageKey) ?>&section=<?= h($sectionKey) ?>">
        <input type="hidden" name="csrf" value="<?= h($_SESSION['csrf']) ?>">
        <input type="hidden" name="page" value="<?= h($pageKey) ?>">
        <input type="hidden" name="section" value="<?= h($sectionKey) ?>">
        <div class="fields">
          <?php $blockCardListOpen = false; ?>
          <?php foreach ($fieldGroups as $groupId => $groupFields): ?>
            <?php
              $groupParsed = $groupId !== '' ? parse_field_group_id($groupId) : null;
              $listPathAttr = '';
              $dragEnabled = false;
              $groupIndex = 0;
              if ($groupParsed !== null) {
                  $groupIndex = $groupParsed['index'];
                  $listPathAttr = list_path_for_group($sectionFieldPrefix, $groupFields[0]['path'], $groupId);
                  $dragEnabled = $canReorderBlocks && ($listGroupCounts[$groupParsed['list']] ?? 0) > 1;
              }
            ?>
            <?php if ($groupId === '' && $blockCardListOpen): ?>
              </div>
              <?php $blockCardListOpen = false; ?>
            <?php endif; ?>
            <?php if ($groupId !== '' && !$blockCardListOpen): ?>
              <div class="block-card-list">
              <?php $blockCardListOpen = true; ?>
            <?php endif; ?>
            <?php if ($groupId !== ''): ?>
              <?php $groupToggleId = 'block-body-' . md5($groupFields[0]['path']); ?>
              <div
                class="block-card block-card--grouped<?= $dragEnabled ? ' is-draggable' : '' ?>"
                data-list-path="<?= h($listPathAttr) ?>"
                data-item-index="<?= h((string) $groupIndex) ?>"
              >
                <div class="group block-card-head">
                  <?php if ($dragEnabled): ?>
                    <span class="drag-handle" draggable="true" title="Arrastrar para cambiar el orden" aria-label="Mover">⋮⋮</span>
                    <span class="drag-label" aria-hidden="true">Mover</span>
                  <?php endif; ?>
                  <button
                    type="button"
                    class="block-card-toggle"
                    aria-expanded="false"
                    aria-controls="<?= h($groupToggleId) ?>"
                  >
                    <span class="block-card-chevron" aria-hidden="true"></span>
                    <span class="block-card-title"><?= h(group_heading($groupFields, $groupId)) ?></span>
                  </button>
                </div>
                <div id="<?= h($groupToggleId) ?>" class="block-card-body" hidden>
            <?php endif; ?>
            <?php foreach ($groupFields as $field): ?>
              <?php
                $long = strlen($field['value']) > 80 || str_contains($field['value'], "\n");
                $image = is_image_value($field['path'], $field['value']);
                $video = !$image && is_video_value($field['path'], $field['value']);
                $fieldName = 'fields[' . bin2hex($field['path']) . ']';
                $enumOptions = field_enum_options($field['path'], $sectionComponent);
                $enumChipKind = $enumOptions !== null ? field_enum_chip_kind($field['path'], $sectionComponent) : null;
              ?>
              <div class="field<?= $long || $image || $video || $enumChipKind !== null ? ' wide' : '' ?>">
                <label title="<?= h($field['path']) ?>">
                  <?= h(label_for($field['path'])) ?>
                </label>
                <?php if ($image): ?>
                  <img class="preview" src="<?= h($field['value']) ?>" alt="">
                <?php elseif ($video): ?>
                  <video class="preview" muted playsinline preload="metadata" controls src="<?= h($field['value']) ?>"></video>
                <?php endif; ?>
                <?php if ($long): ?>
                  <textarea name="<?= h($fieldName) ?>"><?= h($field['value']) ?></textarea>
                <?php elseif ($enumOptions !== null): ?>
                  <?php
                    $chipKind = field_enum_chip_kind($field['path'], $sectionComponent);
                    if ($chipKind !== null) {
                        render_enum_chip_picker($fieldName, $field['value'], $enumOptions, $chipKind);
                    } else {
                        $enumChoices = $enumOptions;
                        if ($field['value'] !== '' && !in_array($field['value'], $enumChoices, true)) {
                            array_unshift($enumChoices, $field['value']);
                        }
                        echo '<select name="', h($fieldName), '">';
                        foreach ($enumChoices as $choice) {
                            echo '<option value="', h($choice), '"', $field['value'] === $choice ? ' selected' : '', '>', h($choice), '</option>';
                        }
                        echo '</select>';
                    }
                  ?>
                <?php else: ?>
                  <input type="text" name="<?= h($fieldName) ?>" value="<?= h($field['value']) ?>"<?= $image ? ' oninput="var img=this.previousElementSibling; if(img && img.tagName===\'IMG\') img.src=this.value;"' : ($video ? ' oninput="var vid=this.previousElementSibling; if(vid && vid.tagName===\'VIDEO\') vid.src=this.value;"' : '') ?>>
                <?php endif; ?>
              </div>
            <?php endforeach; ?>
            <?php if ($groupId !== ''): ?>
                </div>
              </div>
            <?php endif; ?>
          <?php endforeach; ?>
          <?php if ($blockCardListOpen): ?>
            </div>
          <?php endif; ?>
        </div>
        <div class="bar"><button class="primary" name="save" value="1" type="submit">Guardar</button></div>
      </form>
      <script>
        (function () {
          var reorderForm = document.getElementById('reorder-blocks-form');
          if (!reorderForm) {
            return;
          }
          var dragCard = null;
          var listPathInput = reorderForm.querySelector('input[name="list_path"]');
          var orderInput = reorderForm.querySelector('input[name="order"]');

          function cardsForListPath(listPath) {
            return Array.prototype.filter.call(
              document.querySelectorAll('.block-card.is-draggable[data-list-path]'),
              function (card) {
                return card.getAttribute('data-list-path') === listPath;
              }
            );
          }

          function currentOrder(cards) {
            return cards.map(function (card) {
              return parseInt(card.getAttribute('data-item-index') || '0', 10);
            });
          }

          function clearDragOver() {
            document.querySelectorAll('.block-card.is-drag-over').forEach(function (el) {
              el.classList.remove('is-drag-over');
            });
          }

          document.querySelectorAll('.block-card.is-draggable').forEach(function (card) {
            var handle = card.querySelector('.drag-handle');
            if (handle) {
              handle.addEventListener('dragstart', function (event) {
                dragCard = card;
                card.classList.add('is-dragging');
                if (event.dataTransfer) {
                  event.dataTransfer.effectAllowed = 'move';
                  event.dataTransfer.setData('text/plain', card.getAttribute('data-item-index') || '0');
                }
              });
              handle.addEventListener('dragend', function () {
                card.classList.remove('is-dragging');
                clearDragOver();
                dragCard = null;
              });
            }
            card.addEventListener('dragover', function (event) {
              if (!dragCard || dragCard === card) {
                return;
              }
              if (dragCard.getAttribute('data-list-path') !== card.getAttribute('data-list-path')) {
                return;
              }
              event.preventDefault();
              if (event.dataTransfer) {
                event.dataTransfer.dropEffect = 'move';
              }
              clearDragOver();
              card.classList.add('is-drag-over');
            });
            card.addEventListener('dragleave', function () {
              card.classList.remove('is-drag-over');
            });
            card.addEventListener('drop', function (event) {
              event.preventDefault();
              if (!dragCard || dragCard === card) {
                return;
              }
              var listPath = card.getAttribute('data-list-path') || '';
              if (dragCard.getAttribute('data-list-path') !== listPath) {
                return;
              }
              var parent = card.parentNode;
              if (!parent) {
                return;
              }
              var cards = cardsForListPath(listPath);
              var fromIndex = cards.indexOf(dragCard);
              var toIndex = cards.indexOf(card);
              if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) {
                clearDragOver();
                return;
              }
              if (fromIndex < toIndex) {
                parent.insertBefore(dragCard, card.nextSibling);
              } else {
                parent.insertBefore(dragCard, card);
              }
              cards = cardsForListPath(listPath);
              listPathInput.value = listPath;
              orderInput.value = JSON.stringify(currentOrder(cards));
              clearDragOver();
              reorderForm.submit();
            });
          });
        })();
        document.querySelectorAll('.block-card-toggle').forEach(function (btn) {
          btn.addEventListener('click', function () {
            var controlsId = btn.getAttribute('aria-controls') || '';
            var body = controlsId ? document.getElementById(controlsId) : null;
            if (!body) {
              return;
            }
            var willOpen = body.hidden;
            body.hidden = !willOpen;
            btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
            var card = btn.closest('.block-card--grouped');
            if (card) {
              card.classList.toggle('is-expanded', willOpen);
            }
          });
        });
        document.querySelectorAll('[data-chip-picker]').forEach(function (picker) {
          var input = picker.querySelector('input[type="hidden"]');
          if (!input) {
            return;
          }
          picker.querySelectorAll('[data-chip-value]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              var val = btn.getAttribute('data-chip-value') || '';
              input.value = val;
              picker.querySelectorAll('.chip-option').forEach(function (option) {
                var on = option === btn;
                option.classList.toggle('is-selected', on);
                option.setAttribute('aria-pressed', on ? 'true' : 'false');
              });
            });
          });
        });
      </script>
    <?php endif; ?>
  <?php endif; ?>
</main>
<?php endif; ?>
</body>
</html>
