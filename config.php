<?php
// Shared setup: session, JSON headers, database connection, helpers.
session_start();
header('Content-Type: application/json');

function out($data, $code = 200) { http_response_code($code); echo json_encode($data); exit; }
function body() { return json_decode(file_get_contents('php://input'), true) ?: []; }
function need_login() {
  if (empty($_SESSION['uid'])) out(['error' => 'Please log in first.'], 401);
  return (int)$_SESSION['uid'];
}

// XAMPP defaults: user "root", empty password. Change for real deployments.
try {
  $pdo = new PDO('mysql:host=localhost;dbname=qr_thesis;charset=utf8mb4', 'root', '', [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
  ]);
} catch (PDOException $e) {
  out(['error' => 'Database connection failed. Is MySQL running and database.sql imported?'], 500);
}
