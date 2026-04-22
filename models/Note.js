const pool = require('../config/database');
const bcrypt = require('bcryptjs');

class Note {
  static async findAllByUser(userId, { search, labelId, view } = {}) {
    let query = `
      SELECT n.*, 
        GROUP_CONCAT(DISTINCT l.name ORDER BY l.name SEPARATOR ', ') as label_names,
        GROUP_CONCAT(DISTINCT l.id ORDER BY l.name SEPARATOR ',') as label_ids,
        (SELECT ni.image_path FROM note_images ni WHERE ni.note_id = n.id LIMIT 1) as thumbnail
      FROM notes n
      LEFT JOIN note_labels nl ON n.id = nl.note_id
      LEFT JOIN labels l ON nl.label_id = l.id
      WHERE n.user_id = ?
    `;
    const params = [userId];

    if (search) {
      query += ' AND (n.title LIKE ? OR n.content LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    if (labelId) {
      query += ' AND n.id IN (SELECT note_id FROM note_labels WHERE label_id = ?)';
      params.push(labelId);
    }

    query += ' GROUP BY n.id';
    query += ' ORDER BY n.is_pinned DESC, n.pinned_at DESC, n.updated_at DESC';

    const [rows] = await pool.execute(query, params);
    return rows;
  }

  static async findById(id, userId) {
    const [rows] = await pool.execute(
      `SELECT n.*, 
        GROUP_CONCAT(DISTINCT l.name ORDER BY l.name SEPARATOR ', ') as label_names,
        GROUP_CONCAT(DISTINCT l.id ORDER BY l.name SEPARATOR ',') as label_ids
      FROM notes n
      LEFT JOIN note_labels nl ON n.id = nl.note_id
      LEFT JOIN labels l ON nl.label_id = l.id
      WHERE n.id = ? AND n.user_id = ?
      GROUP BY n.id`,
      [id, userId]
    );
    return rows[0] || null;
  }

  static async create(userId, { title, content }) {
    const [result] = await pool.execute(
      'INSERT INTO notes (user_id, title, content) VALUES (?, ?, ?)',
      [userId, title || '', content || '']
    );
    return result.insertId;
  }

  static async update(id, userId, { title, content }) {
    const [result] = await pool.execute(
      'UPDATE notes SET title = ?, content = ?, updated_at = NOW() WHERE id = ? AND user_id = ?',
      [title || '', content || '', id, userId]
    );
    return result.affectedRows > 0;
  }

  static async delete(id, userId) {
    const [result] = await pool.execute(
      'DELETE FROM notes WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return result.affectedRows > 0;
  }

  static async togglePin(id, userId) {
    const note = await this.findById(id, userId);
    if (!note) return false;
    
    const newPinned = note.is_pinned ? 0 : 1;
    const pinnedAt = newPinned ? new Date() : null;
    
    const [result] = await pool.execute(
      'UPDATE notes SET is_pinned = ?, pinned_at = ? WHERE id = ? AND user_id = ?',
      [newPinned, pinnedAt, id, userId]
    );
    return result.affectedRows > 0;
  }

  static async enablePassword(id, userId, password) {
    const hash = await bcrypt.hash(password, 12);
    const [result] = await pool.execute(
      'UPDATE notes SET is_password_protected = 1, note_password_hash = ? WHERE id = ? AND user_id = ?',
      [hash, id, userId]
    );
    return result.affectedRows > 0;
  }

  static async verifyNotePassword(id, userId, password) {
    const [rows] = await pool.execute(
      'SELECT note_password_hash FROM notes WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    if (!rows[0] || !rows[0].note_password_hash) return false;
    return bcrypt.compare(password, rows[0].note_password_hash);
  }

  static async changeNotePassword(id, userId, newPassword) {
    const hash = await bcrypt.hash(newPassword, 12);
    const [result] = await pool.execute(
      'UPDATE notes SET note_password_hash = ? WHERE id = ? AND user_id = ?',
      [hash, id, userId]
    );
    return result.affectedRows > 0;
  }

  static async disablePassword(id, userId) {
    const [result] = await pool.execute(
      'UPDATE notes SET is_password_protected = 0, note_password_hash = NULL WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return result.affectedRows > 0;
  }

  // Image management
  static async getImages(noteId) {
    const [rows] = await pool.execute(
      'SELECT * FROM note_images WHERE note_id = ? ORDER BY created_at ASC',
      [noteId]
    );
    return rows;
  }

  static async addImage(noteId, imagePath) {
    const [result] = await pool.execute(
      'INSERT INTO note_images (note_id, image_path) VALUES (?, ?)',
      [noteId, imagePath]
    );
    return result.insertId;
  }

  static async removeImage(imageId, noteId) {
    const [result] = await pool.execute(
      'DELETE FROM note_images WHERE id = ? AND note_id = ?',
      [imageId, noteId]
    );
    return result.affectedRows > 0;
  }

  // Label management for notes
  static async setLabels(noteId, labelIds) {
    await pool.execute('DELETE FROM note_labels WHERE note_id = ?', [noteId]);
    if (labelIds && labelIds.length > 0) {
      const values = labelIds.map(lid => `(${parseInt(noteId)}, ${parseInt(lid)})`).join(',');
      await pool.execute(`INSERT INTO note_labels (note_id, label_id) VALUES ${values}`);
    }
  }

  static async getNoteLabels(noteId) {
    const [rows] = await pool.execute(
      `SELECT l.* FROM labels l 
       JOIN note_labels nl ON l.id = nl.label_id 
       WHERE nl.note_id = ?
       ORDER BY l.name`,
      [noteId]
    );
    return rows;
  }
}

module.exports = Note;
