const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || 'localhost',
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'personal_dashboard',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true
});

const init = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS settings (
      id INT PRIMARY KEY AUTO_INCREMENT,
      user_name VARCHAR(128) DEFAULT '',
      email VARCHAR(256) DEFAULT '',
      theme VARCHAR(32) DEFAULT 'dark',
      wallpaper VARCHAR(1024) DEFAULT 'wallpaper-1'
    ) ENGINE=InnoDB;
  `);
  // ensure wallpaper column can hold longer URLs - modify to TEXT if necessary
  try {
    await pool.query("ALTER TABLE settings MODIFY COLUMN wallpaper TEXT DEFAULT 'wallpaper-1'");
  } catch (err) {
    // ignore errors (column may already be TEXT or ALTER not needed)
  }
  await pool.query(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INT PRIMARY KEY AUTO_INCREMENT,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      due_date DATE,
      status ENUM('pending','done') DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB;
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS goals (
      id INT PRIMARY KEY AUTO_INCREMENT,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      target_amount DECIMAL(12,2) DEFAULT 0,
      current_amount DECIMAL(12,2) DEFAULT 0,
      status ENUM('active','complete','paused') DEFAULT 'active',
      start_date DATE,
      end_date DATE
    ) ENGINE=InnoDB;
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS finances (
      id INT PRIMARY KEY AUTO_INCREMENT,
      title VARCHAR(255) NOT NULL,
      type ENUM('income','expense') NOT NULL,
      amount DECIMAL(12,2) NOT NULL,
      category VARCHAR(128),
      date DATE,
      note TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB;
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS calendar (
      id INT PRIMARY KEY AUTO_INCREMENT,
      title VARCHAR(255) NOT NULL,
      date DATE,
      start_time TIME,
      end_time TIME,
      note TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB;
  `);
};

const query = async (sql, params) => {
  const [rows] = await pool.query(sql, params);
  return rows;
};

module.exports = { init, query };
