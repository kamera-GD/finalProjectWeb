const User = require('../models/User');

module.exports = {
  // GET /preferences
  getPreferences: async (req, res) => {
    try {
      const preferences = await User.getPreferences(req.session.userId);
      res.render('preferences/index', {
        title: 'Preferences - NoteKeep',
        preferences,
        error: req.flash('error'),
        success: req.flash('success')
      });
    } catch (err) {
      console.error('Preferences error:', err);
      req.flash('error', 'Failed to load preferences');
      res.redirect('/notes');
    }
  },

  // POST /preferences
  updatePreferences: async (req, res) => {
    try {
      const { fontSize, noteColor, theme } = req.body;
      const preferences = {
        fontSize: fontSize || 'medium',
        noteColor: noteColor || '#ffffff',
        theme: theme || 'light'
      };

      await User.updatePreferences(req.session.userId, preferences);
      req.flash('success', 'Preferences updated successfully');
      res.redirect('/preferences');
    } catch (err) {
      console.error('Update preferences error:', err);
      req.flash('error', 'Failed to update preferences');
      res.redirect('/preferences');
    }
  },

  // API: GET /api/preferences
  getPreferencesAPI: async (req, res) => {
    try {
      const preferences = await User.getPreferences(req.session.userId);
      res.json({ success: true, preferences });
    } catch (err) {
      res.status(500).json({ success: false });
    }
  },

  // API: POST /api/preferences
  updatePreferencesAPI: async (req, res) => {
    try {
      const { fontSize, noteColor, theme } = req.body;
      const preferences = {
        fontSize: fontSize || 'medium',
        noteColor: noteColor || '#ffffff',
        theme: theme || 'light'
      };
      await User.updatePreferences(req.session.userId, preferences);
      res.json({ success: true, preferences });
    } catch (err) {
      res.status(500).json({ success: false });
    }
  }
};
