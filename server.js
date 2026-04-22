require('dotenv').config();
const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');
const expressLayouts = require('express-ejs-layouts');
const path = require('path');
const pool = require('./config/database');
const { loadUser } = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 3000;

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layouts/main');
app.set('layout extractScripts', true);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Session
app.use(session({
  secret: process.env.SESSION_SECRET || 'notekeep-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 } // 24 hours
}));

// Flash messages
app.use(flash());

// Load user for all routes
app.use(loadUser);

// Global template variables
app.use((req, res, next) => {
  res.locals.success = req.flash('success');
  res.locals.error = req.flash('error');
  res.locals.currentUser = res.locals.currentUser || null;
  res.locals.preferences = res.locals.preferences || { fontSize: 'medium', noteColor: '#ffffff', theme: 'light' };
  next();
});

// Routes
const authRoutes = require('./routes/authRoutes');
const noteRoutes = require('./routes/noteRoutes');
const labelRoutes = require('./routes/labelRoutes');
const profileRoutes = require('./routes/profileRoutes');
const preferenceRoutes = require('./routes/preferenceRoutes');
const noteController = require('./controllers/noteController');
const preferenceController = require('./controllers/preferenceController');
const { isAuthenticated } = require('./middleware/auth');

app.use('/auth', authRoutes);
app.use('/notes', noteRoutes);
app.use('/labels', labelRoutes);
app.use('/profile', profileRoutes);
app.use('/preferences', preferenceRoutes);

// API routes
app.get('/api/notes/search', isAuthenticated, noteController.searchNotes);
app.get('/api/preferences', isAuthenticated, preferenceController.getPreferencesAPI);
app.post('/api/preferences', isAuthenticated, preferenceController.updatePreferencesAPI);

// Root redirect
app.get('/', (req, res) => {
  if (req.session.userId) {
    return res.redirect('/notes');
  }
  res.redirect('/auth/login');
});

// Initialize database and start server
async function initializeDatabase() {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Database connected successfully');
    
    // Create tables if they don't exist
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        display_name VARCHAR(100) NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        avatar VARCHAR(255) DEFAULT NULL,
        is_activated TINYINT(1) DEFAULT 0,
        activation_token VARCHAR(255) DEFAULT NULL,
        reset_token VARCHAR(255) DEFAULT NULL,
        reset_token_expires DATETIME DEFAULT NULL,
        preferences JSON DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB
    `);

    await connection.execute(`
      CREATE TABLE IF NOT EXISTS notes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        title VARCHAR(500) NOT NULL DEFAULT '',
        content LONGTEXT,
        is_pinned TINYINT(1) DEFAULT 0,
        pinned_at DATETIME DEFAULT NULL,
        is_password_protected TINYINT(1) DEFAULT 0,
        note_password_hash VARCHAR(255) DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB
    `);

    await connection.execute(`
      CREATE TABLE IF NOT EXISTS note_images (
        id INT AUTO_INCREMENT PRIMARY KEY,
        note_id INT NOT NULL,
        image_path VARCHAR(500) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (note_id) REFERENCES notes(id) ON DELETE CASCADE
      ) ENGINE=InnoDB
    `);

    await connection.execute(`
      CREATE TABLE IF NOT EXISTS labels (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        name VARCHAR(100) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE KEY unique_label_per_user (user_id, name)
      ) ENGINE=InnoDB
    `);

    await connection.execute(`
      CREATE TABLE IF NOT EXISTS note_labels (
        note_id INT NOT NULL,
        label_id INT NOT NULL,
        PRIMARY KEY (note_id, label_id),
        FOREIGN KEY (note_id) REFERENCES notes(id) ON DELETE CASCADE,
        FOREIGN KEY (label_id) REFERENCES labels(id) ON DELETE CASCADE
      ) ENGINE=InnoDB
    `);

    connection.release();
    console.log('✅ Database tables verified');
  } catch (err) {
    console.error('❌ Database initialization error:', err.message);
    console.error('Make sure MySQL is running and the database "note_app" exists.');
    console.error('Run: CREATE DATABASE IF NOT EXISTS note_app CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;');
  }
}

initializeDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 NoteKeep server running at http://localhost:${PORT}`);
  });
});

module.exports = app;
