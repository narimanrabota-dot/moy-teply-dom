<?php
if (!defined('DOGOVORY')) { http_response_code(404); exit; }
ini_set('display_errors', '0');
$releaseDir = dirname(__DIR__, 3) . '/dogovory-release-bbc357ab-f8d8020ddecc';
if (!is_dir($releaseDir) || realpath($releaseDir) !== $releaseDir ||
    (@fileperms($releaseDir) & 0777) !== 0700) {
    if (PHP_SAPI === 'cli') { throw new RuntimeException('Release unavailable'); }
    header('Cache-Control: no-store'); http_response_code(503); exit;
}
foreach ([
    'lib.php' => '869c1a27dd66d347c832fa97d7c49ceb723a41bda0ddd84db7063369c0f82489',
] as $entryName => $fileSHA) {
    $entryPath = $releaseDir . '/' . $entryName;
    if (realpath($entryPath) !== $entryPath || !is_file($entryPath)
        || (@fileperms($entryPath) & 0777) !== 0600 || @hash_file('sha256', $entryPath) !== $fileSHA) {
        if (PHP_SAPI === 'cli') { throw new RuntimeException('Release unavailable'); }
        header('Cache-Control: no-store'); http_response_code(503); exit;
    }
}
unset($entryName, $entryPath, $fileSHA);
require $releaseDir . '/lib.php';
