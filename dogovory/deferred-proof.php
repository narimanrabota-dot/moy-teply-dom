<?php
if (PHP_SAPI !== 'cli' || !defined('DOGOVORY')) { http_response_code(404); exit; }
ini_set('display_errors', '0');
$releaseDir = dirname(__DIR__, 3) . '/dogovory-release-bbc357ab-f8d8020ddecc';
if (!is_dir($releaseDir) || realpath($releaseDir) !== $releaseDir ||
    (@fileperms($releaseDir) & 0777) !== 0700) {
    if (PHP_SAPI === 'cli') { throw new RuntimeException('Release unavailable'); }
    header('Cache-Control: no-store'); http_response_code(503); exit;
}
foreach ([
    'access.php' => '56785f2d7765b77b32aa33272fd0a999da37768995d97d850829ee14d9fe0d44',
    'api.php' => 'c202ce9f05c9a67fecea8cd4dae0696cd7b83d2a78354debef29b13662c94ec8',
    'deferred-proof.php' => '6ba420f9b6dc7b3ee57803fee6540573af297f9e9a55043040423837fb7eef2f',
    'device-enroll.php' => '94c5cf48ce9f2638a272ac3b762532faad3dcd1c55a2bf2237892a771304da6f',
    'disk.php' => 'b1e38a7179d5438fc4db56880643f9a1f64f9e764434b8457a4ad2cd5494832b',
    'enrollment.php' => '7cbafb41ca4e6319ad741eda94fb44f1071e035282a39bc1cb47d1dbea8ad7d2',
    'lib.php' => '869c1a27dd66d347c832fa97d7c49ceb723a41bda0ddd84db7063369c0f82489',
    'orders.php' => '1aeaf68f6c2ab4ed8896b4a99d7bf99473a8769e86d455410894f99853c3095a',
    'private-proof.php' => '11e366d614e6587f436110141d542abec6eb474a947a0ba43dd0f3e062947124',
] as $entryName => $fileSHA) {
    $entryPath = $releaseDir . '/' . $entryName;
    if (realpath($entryPath) !== $entryPath || !is_file($entryPath)
        || (@fileperms($entryPath) & 0777) !== 0600 || @hash_file('sha256', $entryPath) !== $fileSHA) {
        if (PHP_SAPI === 'cli') { throw new RuntimeException('Release unavailable'); }
        header('Cache-Control: no-store'); http_response_code(503); exit;
    }
}
unset($entryName, $entryPath, $fileSHA);
require $releaseDir . '/deferred-proof.php';
