<?php
// Devuelve recetas desde data/recipes.json con filtro por ?q=
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

$path = __DIR__ . '/../data/recipes.json';
if (!file_exists($path)) { echo json_encode([]); exit; }

$json = json_decode(file_get_contents($path), true);
$q = isset($_GET['q']) ? mb_strtolower(trim($_GET['q'])) : '';

if ($q === '') {
  echo json_encode($json, JSON_UNESCAPED_UNICODE);
  exit;
}

// Filtro simple: busca en título, tags, tiempo (min), ingredientes
$out = array_filter($json, function($r) use ($q) {
  if (strpos(mb_strtolower($r['title']), $q) !== false) return true;
  if (strpos(mb_strtolower(implode(' ', $r['tags'])), $q) !== false) return true;
  if (preg_match('/(\d+)\s*min/', $q, $m)) {
    return intval($r['time']) <= intval($m[1]);
  }
  foreach ($r['ingredients'] as $ing) {
    if (strpos(mb_strtolower($ing['name']), $q) !== false) return true;
  }
  return false;
});

echo json_encode(array_values($out), JSON_UNESCAPED_UNICODE);
