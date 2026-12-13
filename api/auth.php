<?php
require __DIR__ . '/../config.php';
$action = $_GET['action'] ?? '';

if ($action === 'me') {
  if (empty($_SESSION['uid'])) out(['user' => null]);
  $s = $pdo->prepare('SELECT id, username, email FROM users WHERE id = ?');
  $s->execute([$_SESSION['uid']]);
  out(['user' => $s->fetch() ?: null]);
}

if ($action === 'logout') {
  $_SESSION = [];
  session_destroy();
  out(['ok' => true]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') out(['error' => 'POST required.'], 405);
$b = body();

if ($action === 'register') {
  $name = trim($b['username'] ?? '');
  $email = trim($b['email'] ?? '');
  $pass = $b['password'] ?? '';
  if (!preg_match('/^[A-Za-z0-9_]{3,50}$/', $name)) out(['error' => 'Username: 3-50 letters, numbers or underscores.'], 422);
  if (!filter_var($email, FILTER_VALIDATE_EMAIL)) out(['error' => 'Enter a valid email address.'], 422);
  if (strlen($pass) < 8) out(['error' => 'Password must be at least 8 characters.'], 422);

  $s = $pdo->prepare('SELECT id FROM users WHERE username = ? OR email = ?');
  $s->execute([$name, $email]);
  if ($s->fetch()) out(['error' => 'Username or email is already taken.'], 409);

  $s = $pdo->prepare('INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)');
  $s->execute([$name, $email, password_hash($pass, PASSWORD_DEFAULT)]);
  session_regenerate_id(true);
  $_SESSION['uid'] = (int)$pdo->lastInsertId();
  out(['user' => ['id' => $_SESSION['uid'], 'username' => $name, 'email' => $email]], 201);
}

if ($action === 'login') {
  $s = $pdo->prepare('SELECT * FROM users WHERE email = ?');
  $s->execute([trim($b['email'] ?? '')]);
  $u = $s->fetch();
  if (!$u || !password_verify($b['password'] ?? '', $u['password_hash'])) out(['error' => 'Wrong email or password.'], 401);
  session_regenerate_id(true);
  $_SESSION['uid'] = (int)$u['id'];
  out(['user' => ['id' => $u['id'], 'username' => $u['username'], 'email' => $u['email']]]);
}

out(['error' => 'Unknown action.'], 400);
