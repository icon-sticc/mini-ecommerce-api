-- =====================================================
-- Mini E-Commerce REST API - database script
-- WARNING: running this file again resets all three tables.
-- =====================================================

-- 1. Create the database
CREATE DATABASE IF NOT EXISTS mini_ecommerce
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE mini_ecommerce;

-- Products is dropped first because it references categories
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;

-- 2. Create the tables
CREATE TABLE users (
  id INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT uq_users_email UNIQUE (email)
);

CREATE TABLE categories (
  id INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
);

CREATE TABLE products (
  id INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  image VARCHAR(255) NULL,
  category_id INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  -- One category has many products.
  -- RESTRICT blocks deleting a category that still has products.
  CONSTRAINT fk_products_category
    FOREIGN KEY (category_id) REFERENCES categories (id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE
);

-- 3. Insert sample records
INSERT INTO users (name, email) VALUES
  ('Sok Dara', 'dara@example.com'),
  ('Chan Sreymom', 'sreymom@example.com'),
  ('Kim Visal', 'visal@example.com');

INSERT INTO categories (name, description) VALUES
  ('Electronics', 'Laptops, phones and accessories'),
  ('Clothing', 'Shirts, trousers and shoes'),
  ('Books', 'Textbooks and novels');

INSERT INTO products (name, description, price, stock, image, category_id) VALUES
  ('Gaming Laptop', '16GB RAM, 512GB SSD', 1199.99, 8, 'gaming-laptop.jpg', 1),
  ('Office Laptop', '8GB RAM, 256GB SSD', 649.00, 15, 'office-laptop.jpg', 1),
  ('Wireless Mouse', 'Bluetooth mouse', 19.50, 120, NULL, 1),
  ('Cotton T-Shirt', 'Plain white, size M', 8.00, 200, 'tshirt.jpg', 2),
  ('Running Shoes', 'Lightweight, size 42', 45.75, 40, NULL, 2),
  ('Learning Express.js', 'Beginner guide to building APIs', 25.00, 30, NULL, 3);
