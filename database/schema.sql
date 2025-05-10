-- Database initialization for resume builder
CREATE DATABASE IF NOT EXISTS kalki;
USE kalki;

-- Users table
CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        clerk_id VARCHAR(255) NOT NULL UNIQUE,
        email VARCHAR(255) NOT NULL,
        name VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX clerk_idx (clerk_id)
      );

-- Resumes table with JSON data storage
 CREATE TABLE IF NOT EXISTS resumes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        clerk_user_id VARCHAR(255) NOT NULL,
        title VARCHAR(255) NOT NULL,
        data JSON NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX clerk_user_idx (clerk_user_id),
        CONSTRAINT fk_clerk_user FOREIGN KEY (clerk_user_id) REFERENCES users(clerk_id) ON DELETE CASCADE
      );