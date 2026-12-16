<?php

require_once '../../bootstrap.php';

use Firebase\JWT\JWT;

$teamId = $_ENV['VS_SSO_APPLE_TEAM_ID'];
$clientId = $_ENV['VS_SSO_APPLE_CLIENT_ID'];
$keyId = $_ENV['VS_SSO_APPLE_KEY_ID'];
$privateKey = base64_decode($_ENV['VS_SSO_APPLE_PRIVATE_KEY_B64'] ?? '', true);

if (empty($privateKey)) {
    die("Apple private key not configured");
}

$now = time();
$expiration = $now + (86400 * 180);

// Préparez le payload (les claims) du JWT
$claims = [
    'iss' => $teamId,
    'iat' => $now,
    'exp' => $expiration,
    'aud' => 'https://appleid.apple.com',
    'sub' => $clientId
];

$clientSecret = JWT::encode($claims, $privateKey, 'ES256', $keyId);
