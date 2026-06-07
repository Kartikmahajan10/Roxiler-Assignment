
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Connect to PostgreSQL database
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Automatically create database tables on start
const initDb = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(60) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        address VARCHAR(400) NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(20) DEFAULT 'NORMAL_USER'
      );

      CREATE TABLE IF NOT EXISTS stores (
        id SERIAL PRIMARY KEY,
        name VARCHAR(60) NOT NULL,
        address VARCHAR(400) NOT NULL,
        owner_id INTEGER REFERENCES users(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS ratings (
        id SERIAL PRIMARY KEY,
        rating_value INT CHECK (rating_value BETWEEN 1 AND 5),
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        store_id INTEGER REFERENCES stores(id) ON DELETE CASCADE,
        UNIQUE(user_id, store_id)
      );
    `);
    console.log("Database tables checked/created successfully.");
  } catch (err) {
    console.error("Database initialization error:", err);
  }
};

// Form Input Validation Middleware
const validateSignup = (req, res, next) => {
  const { name, email, address, password } = req.body;

  if (!name || name.length < 20 || name.length > 60) {
    return res.status(400).json({ message: 'Name must be between 20 and 60 characters.' });
  }
  if (!address || address.length > 400) {
    return res.status(400).json({ message: 'Address cannot exceed 400 characters.' });
  }
  if (!password || password.length < 8 || password.length > 16) {
    return res.status(400).json({ message: 'Password must be 8 to 16 characters long.' });
  }
  if (!/[A-Z]/.test(password) || !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    return res.status(400).json({ message: 'Password must include at least one uppercase letter and one special character.' });
  }
  // Basic Email Check
  if (!email || !email.includes('@')) {
    return res.status(400).json({ message: 'Please provide a valid email address.' });
  }
  next();
};

// --- API ROUTING ENDPOINTS ---

// 1. Normal User Signup Route
app.post('/api/auth/signup', validateSignup, async (req, res) => {
  const { name, email, address, password } = req.body;
  try {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await pool.query(
      'INSERT INTO users (name, email, address, password, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, role',
      [name, email, address, hashedPassword, 'NORMAL_USER']
    );
    res.status(201).json(newUser.rows[0]);
  } catch (err) {
    res.status(400).json({ message: 'Email already exists or registration failed.' });
  }
});

// 2. Single Login Endpoint for ALL Roles
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const userResult = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userResult.rows.length === 0) {
      return res.status(400).json({ message: 'Invalid email or password.' });
    }

    const user = userResult.rows[0];
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({ message: 'Invalid email or password.' });
    }

    // Generate JWT token containing the user's role
    const token = jwt.sign(
      { id: user.id, name: user.name, role: user.role, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({ token, role: user.role, name: user.name });
  } catch (err) {
    res.status(500).json({ message: 'Server error during login.' });
  }
});

// Start the Server
const PORT = process.env.PORT || 5000;
initDb().then(() => {
  app.listen(PORT, () => console.log(`Backend API running on http://localhost:${PORT}`));
});