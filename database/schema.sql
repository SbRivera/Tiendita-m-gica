-- ============================================================
-- Tiendita Mágica - Schema MySQL
-- ============================================================

CREATE DATABASE IF NOT EXISTS tiendita_magica
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE tiendita_magica;

-- -------------------------------------------------------
-- Tabla: users (admin + vendedores)
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  role        ENUM('admin', 'vendor') NOT NULL DEFAULT 'vendor',
  is_active   TINYINT(1)  NOT NULL DEFAULT 1,
  created_at  TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Usuario admin inicial
INSERT INTO users (name, role) VALUES ('Administrador', 'admin');

-- -------------------------------------------------------
-- Tabla: categories
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS categories (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(80)  NOT NULL UNIQUE,
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT INTO categories (name) VALUES ('General');

-- -------------------------------------------------------
-- Tabla: products
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS products (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(150) NOT NULL,
  description   TEXT,
  category_id   INT UNSIGNED NOT NULL DEFAULT 1,
  price         DECIMAL(10,2) NOT NULL,
  stock         INT UNSIGNED  NOT NULL DEFAULT 0,
  image_url     VARCHAR(300),
  is_active     TINYINT(1)   NOT NULL DEFAULT 1,
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_product_category FOREIGN KEY (category_id) REFERENCES categories(id)
) ENGINE=InnoDB;

-- -------------------------------------------------------
-- Tabla: clients
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS clients (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(150) NOT NULL,
  phone       VARCHAR(20),
  points      INT UNSIGNED NOT NULL DEFAULT 0,
  created_at  TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- -------------------------------------------------------
-- Tabla: sales
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS sales (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  vendor_id   INT UNSIGNED NOT NULL,
  client_id   INT UNSIGNED,
  total       DECIMAL(10,2) NOT NULL,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_sale_vendor FOREIGN KEY (vendor_id) REFERENCES users(id),
  CONSTRAINT fk_sale_client FOREIGN KEY (client_id) REFERENCES clients(id)
) ENGINE=InnoDB;

-- -------------------------------------------------------
-- Tabla: sale_items
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS sale_items (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  sale_id     INT UNSIGNED NOT NULL,
  product_id  INT UNSIGNED NOT NULL,
  quantity    INT UNSIGNED NOT NULL,
  unit_price  DECIMAL(10,2) NOT NULL,
  CONSTRAINT fk_saleitem_sale    FOREIGN KEY (sale_id)    REFERENCES sales(id),
  CONSTRAINT fk_saleitem_product FOREIGN KEY (product_id) REFERENCES products(id)
) ENGINE=InnoDB;

-- -------------------------------------------------------
-- Tabla: points_history
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS points_history (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  client_id    INT UNSIGNED NOT NULL,
  sale_id      INT UNSIGNED NOT NULL,
  points_added INT NOT NULL,
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_ph_client FOREIGN KEY (client_id) REFERENCES clients(id),
  CONSTRAINT fk_ph_sale   FOREIGN KEY (sale_id)   REFERENCES sales(id)
) ENGINE=InnoDB;

-- -------------------------------------------------------
-- Tabla: prize_history
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS prize_history (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  client_id   INT UNSIGNED NOT NULL,
  vendor_id   INT UNSIGNED NOT NULL,
  product_id  INT UNSIGNED NOT NULL,
  points_used INT UNSIGNED NOT NULL DEFAULT 10,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_prz_client  FOREIGN KEY (client_id)  REFERENCES clients(id),
  CONSTRAINT fk_prz_vendor  FOREIGN KEY (vendor_id)  REFERENCES users(id),
  CONSTRAINT fk_prz_product FOREIGN KEY (product_id) REFERENCES products(id)
) ENGINE=InnoDB;
