<?php
// Guarda favoritos en sesión (simulación)
session_start();
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

if (!isset($_SESSION['favorites'])) $_SESSION['favorites'] = [];

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'POST') {
  $body = json_decode(file_get_contents('php://input'), true);
  $id = $body['id'] ?? null;
  if ($id === null) { echo json_encode(['ok'=>false]); exit; }

  $idx = array_search($id, $_SESSION['favorites']);
  if ($idx === false) {
    $_SESSION['favorites'][] = $id;
  } else {
    array_splice($_SESSION['favorites'], $idx, 1);
  }
}

echo json_encode(['ok'=>true, 'favorites'=>array_values($_SESSION['favorites'])], JSON_UNESCAPED_UNICODE);
