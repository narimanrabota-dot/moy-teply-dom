<?php
// Вход в генератор договоров. Общего пароля нет (владелец, 15.10.2026: «сотрудник сам задаёт
// свой пароль» — это код из 3 цифр внутри самой программы). При первом открытии страница
// выдаёт браузеру подписанную cookie на год: без неё API Диска не отвечает, так что напрямую,
// мимо страницы программы, на Диск ничего не записать.
define('DOGOVORY', 1);
require __DIR__ . '/lib.php';

header('X-Robots-Tag: noindex, nofollow');

$f = (string)($_GET['f'] ?? '');
if (!logged_in()) {
  if ($f === 'assets.js') { http_response_code(401); exit; }
  set_login_cookie();
}

// Файлы программы лежат в app/ с расширением .dat: nginx хостинга сам отдаёт .js/.css
// в обход .htaccess, а .dat пропускает к Apache, где app/ закрыта.
$files = ['' => ['index.dat', 'text/html; charset=utf-8'], 'index.html' => ['index.dat', 'text/html; charset=utf-8'],
          'assets.js' => ['assets.dat', 'application/javascript; charset=utf-8']];
if (!isset($files[$f])) { http_response_code(404); exit; }
list($file, $type) = $files[$f];
$path = __DIR__ . '/app/' . $file;
if ($file === 'index.dat') {
    foreach ([
        'access.php' => 'cd7fcc320bf685a0be69ef36df224a6dbcbe565de1c708078c13570994c283f7',
        'api.php' => 'ed7c914e48fcf0c4bd7784ed064845d4abb18dfca7150dea7377ace4a2520288',
        'deferred-proof.php' => '26989d19f8740f59eb00a732feaadc6cfd868d2ade5bcb86a4f4bbfc77c0f39b',
        'device-enroll.php' => '62f380b5b84892561a4ed4dba939a8ea8ffdf3544dd3ec7feb2b5ab028d2b9e6',
        'disk.php' => 'f061d2f7ab8bbbe676c77454c2e311184cf54300f4fb325be7e3639732e3762d',
        'enrollment.php' => '282164cbfcfacfdf0828f5fdf2a7e356719e9b961edf1412118472dba380b507',
        'lib.php' => '0c10c821bdfe26a4884b43b21d0a4cf34a6c8a84dbe943e9dea365d969d6c449',
        'orders.php' => '8fb434afaeeba95992d147e111d61f583f680245f19e37492498ba636e1c707a',
    ] as $local => $digest) {
        if (@hash_file('sha256', __DIR__ . '/' . $local) !== $digest) {
            header('Cache-Control: no-store'); http_response_code(503); exit;
        }
    }
    ini_set('display_errors', '0');
    $releaseDir = dirname(__DIR__, 3) . '/dogovory-form-e7333185';
    if (!is_dir($releaseDir) || realpath($releaseDir) !== $releaseDir ||
        (@fileperms($releaseDir) & 0777) !== 0700) {
        if (PHP_SAPI === 'cli') { throw new RuntimeException('Release unavailable'); }
        header('Cache-Control: no-store'); http_response_code(503); exit;
    }
    foreach ([
        'index.dat' => 'e73331856f72ef774ef769797ac05755e7fd27aa7796fa55f9e371869098161c',
    ] as $entryName => $fileSHA) {
        $entryPath = $releaseDir . '/' . $entryName;
        if (realpath($entryPath) !== $entryPath || !is_file($entryPath)
            || (@fileperms($entryPath) & 0777) !== 0600 || @hash_file('sha256', $entryPath) !== $fileSHA) {
            if (PHP_SAPI === 'cli') { throw new RuntimeException('Release unavailable'); }
            header('Cache-Control: no-store'); http_response_code(503); exit;
        }
    }
    unset($entryName, $entryPath, $fileSHA);
    $path = $releaseDir . '/index.dat';
}
$etag = '"' . md5_file($path) . '"';
header('Content-Type: ' . $type);
header('ETag: ' . $etag);
header('Cache-Control: private, no-cache');
if (trim($_SERVER['HTTP_IF_NONE_MATCH'] ?? '') === $etag) { http_response_code(304); exit; }
if (!ini_get('zlib.output_compression') && function_exists('ob_gzhandler')) ob_start('ob_gzhandler');
readfile($path);
