const pool = require('../config/database');

class Label {
  static async findAllByUser(userId) {
    const [rows] = await pool.execute(
      'SELECT l.*, COUNT(nl.note_id) as note_count FROM labels l LEFT JOIN note_labels nl ON l.id = nl.label_id WHERE l.user_id = ? GROUP BY l.id ORDER BY l.name',
      [userId]
    );
    return rows;
  }

  static async findById(id, userId) {
    const [rows] = await pool.execute(
      'SELECT * FROM labels WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return rows[0] || null;
  }

  static async create(userId, name) {
    try {
      const [result] = await pool.execute(
        'INSERT INTO labels (user_id, name) VALUES (?, ?)',
        [userId, name.trim()]
      );
      return { id: result.insertId, name: name.trim() };
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return null; // Label already exists
      }
      throw err;
    }
  }

  static async update(id, userId, name) {
    try {
      const [result] = await pool.execute(
        'UPDATE labels SET name = ? WHERE id = ? AND user_id = ?',
        [name.trim(), id, userId]
      );
      return result.affectedRows > 0;
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return false;
      }
      throw err;
    }
  }

  static async delete(id, userId) {
    const [result] = await pool.execute(
      'DELETE FROM labels WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return result.affectedRows > 0;
  }
}

module.exports = Label;
