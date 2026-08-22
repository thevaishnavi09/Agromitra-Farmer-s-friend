-- =========================================================
-- Agromitra Database Schema for MySQL 8.0
-- Database: agromitra_db
-- =========================================================

CREATE DATABASE IF NOT EXISTS agromitra_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE agromitra_db;

-- 1. Table for Farmer Community Posts
CREATE TABLE IF NOT EXISTS posts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    farmer_name VARCHAR(100) NOT NULL,
    caption TEXT NOT NULL,
    image_path VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Table for Post Comments / Expert Advice
CREATE TABLE IF NOT EXISTS comments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    post_id INT NOT NULL,
    user_name VARCHAR(100) NOT NULL,
    comment_text TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_post_comment FOREIGN KEY (post_id) 
        REFERENCES posts(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================================================
-- Sample Seed Data for Demonstration & Testing
-- =========================================================

INSERT INTO posts (farmer_name, caption, image_path) VALUES
('Ramesh Patil (Nashik)', 'Observed yellow spots with dark concentric rings on tomato leaves after recent rainfall. Is this Early Blight?', '/static/uploads/sample_tomato_blight.jpg'),
('Suresh Shinde (Pune)', 'Organic neem oil spray (5ml per liter water) gave great results against aphid infestation on my chilli crop!', '/static/uploads/sample_chilli_care.jpg'),
('Dr. A. Sharma (Krishi Vigyan Kendra)', 'Important Advisory: Maintain proper drainage in sugarcane and paddy fields to prevent fungal root rot during monsoon.', NULL);

INSERT INTO comments (post_id, user_name, comment_text) VALUES
(1, 'Dr. K. Verma', 'Yes Ramesh ji, this matches Early Blight (Alternaria solani). Apply Mancozeb 75% WP @ 2g/liter or Copper Oxychloride promptly.'),
(1, 'Sunil Gaikwad', 'Also prune lower infected leaves to prevent soil-splash spread.'),
(2, 'Ganesh Jadhav', 'Thanks for sharing Suresh bhau! Did you spray in the morning or evening?'),
(2, 'Suresh Shinde', 'Always spray during late evening (after 5 PM) to avoid leaf scorch from harsh sun.');
