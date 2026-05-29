const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

const USERS_FILE = path.join(__dirname, 'public/data/users.json');
const PRODUCTS_FILE = path.join(__dirname, 'public/data/products.json');

async function migrate() {
  let connection;
  try {
    // Connect without database first to create it
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || '127.0.0.1',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      port: process.env.DB_PORT || 3306,
    });

    console.log('Creating database if not exists...');
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'CLOSETCYCLE'}\``);
    await connection.query(`USE \`${process.env.DB_NAME || 'CLOSETCYCLE'}\``);

    console.log('Creating tables...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        phone VARCHAR(20),
        location VARCHAR(255),
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS products (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        price DECIMAL(10, 2) NOT NULL,
        category VARCHAR(100),
        size VARCHAR(50),
        \`condition\` VARCHAR(50),
        location VARCHAR(255),
        sellerId INT,
        image VARCHAR(255),
        rating INT DEFAULT 5,
        dateCreated DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (sellerId) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // 1. Migrate Users
    console.log('Migrating users...');
    const usersData = JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
    for (const user of usersData) {
      await connection.query(
        'INSERT INTO users (id, name, email, password, phone, location, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE name=VALUES(name)',
        [user.id, user.name, user.email, user.password, user.phone, user.location, new Date(user.createdAt)]
      );
    }
    console.log('Users migrated successfully.');

    // 2. Migrate Products
    console.log('Migrating products...');
    const productsData = JSON.parse(fs.readFileSync(PRODUCTS_FILE, 'utf8'));
    for (const product of productsData) {
      let sellerId = product.sellerId;
      let location = product.location;
      
      // If sellerId is missing, try to find user by email or name
      if (!sellerId) {
        let user;
        if (product.sellerEmail) {
          const [usersByEmail] = await connection.query('SELECT id, location FROM users WHERE email = ?', [product.sellerEmail]);
          if (usersByEmail.length > 0) user = usersByEmail[0];
        }
        
        if (!user && product.seller) {
          const [usersByName] = await connection.query('SELECT id, location FROM users WHERE name = ?', [product.seller]);
          if (usersByName.length > 0) user = usersByName[0];
        }

        if (user) {
          sellerId = user.id;
          // Use user's location if product location is missing
          if (!location) location = user.location;
        }
      }

      await connection.query(
        'INSERT INTO products (id, title, description, price, category, size, `condition`, location, sellerId, image, rating, dateCreated) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE title=VALUES(title), sellerId=VALUES(sellerId), location=VALUES(location), dateCreated=VALUES(dateCreated)',
        [
          product.id,
          product.title,
          product.description,
          product.price,
          product.category,
          product.size || 'Not Specified',
          product.condition,
          location || 'Not Specified',
          sellerId || null,
          product.image,
          product.rating || 5,
          product.dateCreated ? new Date(product.dateCreated) : new Date()
        ]
      );
    }
    console.log('Products migrated successfully.');

    console.log('Migration complete!');
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  } finally {
    if (connection) await connection.end();
  }
}

migrate();
