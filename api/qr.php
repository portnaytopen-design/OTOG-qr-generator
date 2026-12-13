<?php
require __DIR__ . '/../config.php';
$uid = need_login();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
  $s = $pdo->prepare('SELECT id, label, content, size, error_level, fg_color, bg_color, created_at
                      FROM qr_codes WHERE user_id = ? ORDER BY created_at DESC, id DESC');
  $s->execute([$uid]);
  out(['items' => $s->fetchAll()]);
}

if ($method === 'POST') {
  $b = body();
  $content = trim($b['content'] ?? '');
  $label = trim($b['label'] ?? '') ?: mb_substr($content, 0, 40);
  $size = (int)($b['size'] ?? 300);
  $level = $b['error_level'] ?? 'M';
  $fg = $b['fg_color'] ?? '#000000';
  $bg = $b['bg_color'] ?? '#ffffff';

  if ($content === '' || mb_strlen($content) > 1000) out(['error' => 'Content must be 1-1000 characters.'], 422);
  if (!in_array($size, [200, 300, 400, 600], true)) out(['error' => 'Invalid size.'], 422);
  if (!in_array($level, ['L', 'M', 'Q', 'H'], true)) out(['error' => 'Invalid error level.'], 422);
  if (!preg_match('/^#[0-9a-fA-F]{6}$/', $fg) || !preg_match('/^#[0-9a-fA-F]{6}$/', $bg)) out(['error' => 'Invalid color.'], 422);

  $s = $pdo->prepare('INSERT INTO qr_codes (user_id, label, content, size, error_level, fg_color, bg_color)
                      VALUES (?, ?, ?, ?, ?, ?, ?)');
  $s->execute([$uid, mb_substr($label, 0, 100), $content, $size, $level, $fg, $bg]);
  out(['id' => (int)$pdo->lastInsertId()], 201);
}

if ($method === 'DELETE') {
  $s = $pdo->prepare('DELETE FROM qr_codes WHERE id = ? AND user_id = ?');
  $s->execute([(int)($_GET['id'] ?? 0), $uid]);
  out(['deleted' => $s->rowCount()]);
}

out(['error' => 'Method not allowed.'], 405);
