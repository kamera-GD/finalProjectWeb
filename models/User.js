const pool = require('../config/database');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

class User {
  static async create({ email, displayName, password }) {
    const passwordHash = await bcrypt.hash(password, 12);
    const activationToken = uuidv4();
    const [result] = await pool.execute(
      'INSERT INTO users (email, display_name, password_hash, activation_token, preferences) VALUES (?, ?, ?, ?, ?)',
      [email, displayName, passwordHash, activationToken, JSON.stringify({
        fontSize: 'medium',
        noteColor: '#ffffff',
        theme: 'light'
      })]
    );
    return { id: result.insertId, activationToken };
  }

  static async findByEmail(email) {
    const [rows] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0] || null;
  }

  static async findById(id) {
    const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [id]);
    return rows[0] || null;
  }

  static async verifyPassword(plainPassword, hashedPassword) {
    return bcrypt.compare(plainPassword, hashedPassword);
  }

  static async activate(token) {
    const [result] = await pool.execute(
      'UPDATE users SET is_activated = 1, activation_token = NULL WHERE activation_token = ?',
      [token]
    );
    return result.affectedRows > 0;
  }

  static async updateProfile(id, { displayName, avatar }) {
    let query = 'UPDATE users SET display_name = ?';
    const params = [displayName];
    if (avatar) {
      query += ', avatar = ?';
      params.push(avatar);
    }
    query += ' WHERE id = ?';
    params.push(id);
    const [result] = await pool.execute(query, params);
    return result.affectedRows > 0;
  }

  static async updateAvatar(id, avatarPath) {
    const [result] = await pool.execute(
      'UPDATE users SET avatar = ? WHERE id = ?',
      [avatarPath, id]
    );
    return result.affectedRows > 0;
  }

  static async changePassword(id, newPassword) {
    const passwordHash = await bcrypt.hash(newPassword, 12);
    const [result] = await pool.execute(
      'UPDATE users SET password_hash = ? WHERE id = ?',
      [passwordHash, id]
    );
    return result.affectedRows > 0;
  }

  static async setResetToken(email) {
    const resetToken = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
    const [result] = await pool.execute(
      'UPDATE users SET reset_token = ?, reset_token_expires = ? WHERE email = ?',
      [resetToken, expires, email]
    );
    return result.affectedRows > 0 ? resetToken : null;
  }

  static async verifyResetToken(email, token) {
    const [rows] = await pool.execute(
      'SELECT * FROM users WHERE email = ? AND reset_token = ? AND reset_token_expires > NOW()',
      [email, token]
    );
    return rows[0] || null;
  }

  static async resetPassword(email, newPassword) {
    const passwordHash = await bcrypt.hash(newPassword, 12);
    const [result] = await pool.execute(
      'UPDATE users SET password_hash = ?, reset_token = NULL, reset_token_expires = NULL WHERE email = ?',
      [passwordHash, email]
    );
    return result.affectedRows > 0;
  }

  static async updatePreferences(id, preferences) {
    const [result] = await pool.execute(
      'UPDATE users SET preferences = ? WHERE id = ?',
      [JSON.stringify(preferences), id]
    );
    return result.affectedRows > 0;
  }

  static async getPreferences(id) {
    const [rows] = await pool.execute('SELECT preferences FROM users WHERE id = ?', [id]);
    if (rows[0] && rows[0].preferences) {
      return typeof rows[0].preferences === 'string' 
        ? JSON.parse(rows[0].preferences) 
        : rows[0].preferences;
    }
    return { fontSize: 'medium', noteColor: '#ffffff', theme: 'light' };
  }
}

module.exports = User;
