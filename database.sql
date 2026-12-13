CREATE DATABASE IF NOT EXISTS qr_thesis CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE qr_thesis;

CREATE TABLE IF NOT EXISTS users (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(50)  NOT NULL UNIQUE,
  email         VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS qr_codes (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  label       VARCHAR(100) NOT NULL,
  content     TEXT NOT NULL,
  size        SMALLINT UNSIGNED NOT NULL DEFAULT 300,
  error_level ENUM('L','M','Q','H') NOT NULL DEFAULT 'M',
  fg_color    CHAR(7) NOT NULL DEFAULT '#000000',
  bg_color    CHAR(7) NOT NULL DEFAULT '#ffffff',
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_qr_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_created (user_id, created_at)
) ENGINE=InnoDB;
