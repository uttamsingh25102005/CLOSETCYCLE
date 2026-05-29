const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const db = require('./db');
require('dotenv').config();

const app = express();

const UPLOADS_DIR = path.join(__dirname, '../public/uploads');

// Ensure uploads directory exists
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Multer configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, UPLOADS_DIR)
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, uniqueSuffix + path.extname(file.originalname))
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|webp|gif/;
    const mimetype = filetypes.test(file.mimetype);
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());

    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Only images (jpeg, jpg, png, webp, gif) are allowed'));
  }
});

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Serve HTML pages
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/login.html'));
});

app.get('/register', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/register.html'));
});

app.get('/profile', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/profile.html'));
});

app.get('/create-listing', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/create-listing.html'));
});

app.get('/product/:id', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/product.html'));
});

// Upload image API
app.post('/api/upload', upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded' });
  }
  const imageUrl = `/uploads/${req.file.filename}`;
  res.json({ success: true, imageUrl });
});

// Auth API routes
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const [users] = await db.query('SELECT * FROM users WHERE email = ? AND password = ?', [email, password]);
    
    if (users.length > 0) {
      const user = users[0];
      const { password: _, ...userWithoutPassword } = user;
      res.json({ 
        success: true, 
        token: 'test-token-' + Date.now() + '-' + user.id,
        user: userWithoutPassword
      });
    } else {
      res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error during login', error: error.message });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name, phone, location } = req.body;
    
    const [existingUsers] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (existingUsers.length > 0) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }
    
    const [result] = await db.query(
      'INSERT INTO users (name, email, password, phone, location) VALUES (?, ?, ?, ?, ?)',
      [name, email, password, phone, location]
    );
    
    const newUser = {
      id: result.insertId,
      name,
      email,
      phone,
      location,
      createdAt: new Date().toISOString()
    };
    
    res.json({ 
      success: true, 
      token: 'test-token-' + Date.now() + '-' + newUser.id,
      user: newUser
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to register user', error: error.message });
  }
});

// User management API
app.get('/api/admin/users', async (req, res) => {
  try {
    const [users] = await db.query('SELECT id, name, email, phone, location, createdAt FROM users');
    res.json(users);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch users', error: error.message });
  }
});

app.delete('/api/admin/users/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [result] = await db.query('DELETE FROM users WHERE id = ?', [id]);
    
    if (result.affectedRows > 0) {
      res.json({ success: true, message: 'User and their products deleted' });
    } else {
      res.status(404).json({ success: false, message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete user', error: error.message });
  }
});

// Product API routes
app.get('/api/products', async (req, res) => {
  try {
    const [products] = await db.query(`
      SELECT p.*, u.name as seller, u.email as sellerEmail 
      FROM products p 
      LEFT JOIN users u ON p.sellerId = u.id 
      ORDER BY p.dateCreated DESC
    `);
    res.json(products);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch products', error: error.message });
  }
});

app.get('/api/products/:id', async (req, res) => {
  try {
    const [products] = await db.query(`
      SELECT p.*, u.name as seller, u.email as sellerEmail 
      FROM products p 
      LEFT JOIN users u ON p.sellerId = u.id 
      WHERE p.id = ?
    `, [req.params.id]);

    if (products.length > 0) {
      res.json(products[0]);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch product', error: error.message });
  }
});

app.post('/api/products', async (req, res) => {
  try {
    const { title, description, price, category, size, condition, location, sellerId, image } = req.body;
    
    const [result] = await db.query(
      'INSERT INTO products (title, description, price, category, size, `condition`, location, sellerId, image) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [title, description, price, category, size, condition, location, sellerId, image]
    );
    
    const [newProducts] = await db.query(`
      SELECT p.*, u.name as seller, u.email as sellerEmail 
      FROM products p 
      LEFT JOIN users u ON p.sellerId = u.id 
      WHERE p.id = ?
    `, [result.insertId]);

    res.json({ success: true, message: 'Product created', product: newProducts[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to save product', error: error.message });
  }
});

app.delete('/api/products/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [result] = await db.query('DELETE FROM products WHERE id = ?', [id]);
    
    if (result.affectedRows > 0) {
      res.json({ success: true, message: 'Product deleted' });
    } else {
      res.status(404).json({ success: false, message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete product', error: error.message });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Server error', error: err.message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
