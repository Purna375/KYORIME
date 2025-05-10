const mysql = require("mysql2/promise");
require("dotenv").config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "8144268322",
  database: process.env.DB_NAME || "kalki",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Test database connection
const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log("Database connection established successfully");
    connection.release();
    return true;
  } catch (error) {
    console.error("Error connecting to database:", error.message);
    return false;
  }
};

// Initialize database tables
const initDatabase = async () => {
  try {
    const connection = await pool.getConnection();

    // Create users table first (this is necessary for foreign key relationships)
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        clerk_id VARCHAR(255) NOT NULL UNIQUE,
        email VARCHAR(255) NOT NULL,
        name VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX clerk_idx (clerk_id)
      )
    `);

    console.log("Users table initialized");

    // Create resumes table with a clerk_user_id column (string) instead of user_id (int)
    await connection.query(`
      CREATE TABLE IF NOT EXISTS resumes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        clerk_user_id VARCHAR(255) NOT NULL,
        title VARCHAR(255) NOT NULL,
        data JSON NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX clerk_user_idx (clerk_user_id),
        CONSTRAINT fk_clerk_user FOREIGN KEY (clerk_user_id) REFERENCES users(clerk_id) ON DELETE CASCADE
      )
    `);

    console.log("Resumes table initialized");

    // Add this to your initDatabase function in db.js
    await connection.query(`
  CREATE TABLE IF NOT EXISTS cover_letters (
    id INT AUTO_INCREMENT PRIMARY KEY,
    clerk_user_id VARCHAR(255) NOT NULL,
    title VARCHAR(255) NOT NULL,
    company VARCHAR(255) NOT NULL,
    job_title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    form_data JSON NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX clerk_user_idx (clerk_user_id),
    CONSTRAINT fk_clerk_cover_letters FOREIGN KEY (clerk_user_id) REFERENCES users(clerk_id) ON DELETE CASCADE
  )
`);
    console.log("Cover letters table initialized");

    connection.release();
  } catch (error) {
    console.error("Error initializing database:", error.message);
  }
};

module.exports = {
  pool,
  testConnection,
  initDatabase,
};
