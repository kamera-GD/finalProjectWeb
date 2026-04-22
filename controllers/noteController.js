const Note = require('../models/Note');
const Label = require('../models/Label');

module.exports = {
  // GET /notes
  index: async (req, res) => {
    try {
      const { search, label, view } = req.query;
      const viewMode = view || req.session.viewMode || 'grid';
      req.session.viewMode = viewMode;

      const notes = await Note.findAllByUser(req.session.userId, { search, labelId: label });
      const labels = await Label.findAllByUser(req.session.userId);

      res.render('notes/index', {
        title: 'My Notes - NoteKeep',
        notes,
        labels,
        viewMode,
        search: search || '',
        activeLabel: label || '',
        error: req.flash('error'),
        success: req.flash('success')
      });
    } catch (err) {
      console.error('Notes index error:', err);
      req.flash('error', 'Failed to load notes');
      res.render('notes/index', { 
        title: 'My Notes - NoteKeep',
        notes: [], labels: [], viewMode: 'grid', 
        search: '', activeLabel: '',
        error: ['Failed to load notes'], success: null
      });
    }
  },

  // GET /notes/new
  newNote: async (req, res) => {
    try {
      const noteId = await Note.create(req.session.userId, { title: '', content: '' });
      res.redirect(`/notes/${noteId}/edit`);
    } catch (err) {
      console.error('Create note error:', err);
      req.flash('error', 'Failed to create note');
      res.redirect('/notes');
    }
  },

  // GET /notes/:id/edit
  editNote: async (req, res) => {
    try {
      const note = await Note.findById(req.params.id, req.session.userId);
      if (!note) {
        req.flash('error', 'Note not found');
        return res.redirect('/notes');
      }

      // Check if password-protected and not unlocked
      if (note.is_password_protected && !req.session[`note_unlocked_${note.id}`]) {
        return res.render('notes/password-prompt', {
          title: 'Unlock Note - NoteKeep',
          note,
          action: 'edit',
          error: req.flash('error')
        });
      }

      const images = await Note.getImages(note.id);
      const labels = await Label.findAllByUser(req.session.userId);
      const noteLabels = await Note.getNoteLabels(note.id);

      res.render('notes/editor', {
        title: `Edit Note - NoteKeep`,
        note,
        images,
        labels,
        noteLabels,
        error: req.flash('error'),
        success: req.flash('success')
      });
    } catch (err) {
      console.error('Edit note error:', err);
      req.flash('error', 'Failed to load note');
      res.redirect('/notes');
    }
  },

  // POST /notes/:id/unlock
  unlockNote: async (req, res) => {
    try {
      const { password, action } = req.body;
      const note = await Note.findById(req.params.id, req.session.userId);
      
      if (!note) {
        return res.redirect('/notes');
      }

      const valid = await Note.verifyNotePassword(note.id, req.session.userId, password);
      if (!valid) {
        req.flash('error', 'Incorrect password');
        return res.redirect(`/notes/${note.id}/edit`);
      }

      req.session[`note_unlocked_${note.id}`] = true;
      
      if (action === 'delete') {
        return res.redirect(`/notes/${note.id}/delete`);
      }
      res.redirect(`/notes/${note.id}/edit`);
    } catch (err) {
      console.error('Unlock error:', err);
      req.flash('error', 'Failed to unlock note');
      res.redirect('/notes');
    }
  },

  // PUT /notes/:id (API - auto-save)
  autoSave: async (req, res) => {
    try {
      const { title, content } = req.body;
      const success = await Note.update(req.params.id, req.session.userId, { title, content });
      res.json({ success });
    } catch (err) {
      console.error('Auto-save error:', err);
      res.status(500).json({ success: false, error: 'Failed to save' });
    }
  },

  // POST /notes/:id/delete
  deleteNote: async (req, res) => {
    try {
      const note = await Note.findById(req.params.id, req.session.userId);
      if (!note) {
        return res.status(404).json({ success: false, error: 'Note not found' });
      }

      // Check password protection
      if (note.is_password_protected && !req.session[`note_unlocked_${note.id}`]) {
        return res.status(403).json({ success: false, error: 'Note is locked', requirePassword: true });
      }

      await Note.delete(req.params.id, req.session.userId);
      
      // Clean up unlocked session
      delete req.session[`note_unlocked_${note.id}`];
      
      if (req.xhr || req.headers.accept?.indexOf('json') > -1) {
        return res.json({ success: true });
      }
      req.flash('success', 'Note deleted successfully');
      res.redirect('/notes');
    } catch (err) {
      console.error('Delete note error:', err);
      if (req.xhr || req.headers.accept?.indexOf('json') > -1) {
        return res.status(500).json({ success: false, error: 'Failed to delete' });
      }
      req.flash('error', 'Failed to delete note');
      res.redirect('/notes');
    }
  },

  // POST /notes/:id/pin
  togglePin: async (req, res) => {
    try {
      await Note.togglePin(req.params.id, req.session.userId);
      res.json({ success: true });
    } catch (err) {
      console.error('Pin toggle error:', err);
      res.status(500).json({ success: false });
    }
  },

  // POST /notes/:id/images
  uploadImages: async (req, res) => {
    try {
      const images = [];
      if (req.files && req.files.length > 0) {
        for (const file of req.files) {
          const imagePath = `/uploads/notes/${file.filename}`;
          const imageId = await Note.addImage(req.params.id, imagePath);
          images.push({ id: imageId, image_path: imagePath });
        }
      }
      res.json({ success: true, images });
    } catch (err) {
      console.error('Upload images error:', err);
      res.status(500).json({ success: false, error: 'Failed to upload images' });
    }
  },

  // DELETE /notes/:id/images/:imageId
  deleteImage: async (req, res) => {
    try {
      await Note.removeImage(req.params.imageId, req.params.id);
      res.json({ success: true });
    } catch (err) {
      console.error('Delete image error:', err);
      res.status(500).json({ success: false });
    }
  },

  // POST /notes/:id/labels
  updateLabels: async (req, res) => {
    try {
      const { labelIds } = req.body;
      await Note.setLabels(req.params.id, labelIds || []);
      res.json({ success: true });
    } catch (err) {
      console.error('Update labels error:', err);
      res.status(500).json({ success: false });
    }
  },

  // POST /notes/:id/enable-password
  enablePassword: async (req, res) => {
    try {
      const { password, confirmPassword } = req.body;
      
      if (password !== confirmPassword) {
        return res.status(400).json({ success: false, error: 'Passwords do not match' });
      }

      await Note.enablePassword(req.params.id, req.session.userId, password);
      res.json({ success: true });
    } catch (err) {
      console.error('Enable password error:', err);
      res.status(500).json({ success: false });
    }
  },

  // POST /notes/:id/change-password
  changeNotePassword: async (req, res) => {
    try {
      const { currentPassword, newPassword, confirmNewPassword } = req.body;
      
      if (newPassword !== confirmNewPassword) {
        return res.status(400).json({ success: false, error: 'New passwords do not match' });
      }

      const valid = await Note.verifyNotePassword(req.params.id, req.session.userId, currentPassword);
      if (!valid) {
        return res.status(400).json({ success: false, error: 'Current password is incorrect' });
      }

      await Note.changeNotePassword(req.params.id, req.session.userId, newPassword);
      res.json({ success: true });
    } catch (err) {
      console.error('Change note password error:', err);
      res.status(500).json({ success: false });
    }
  },

  // POST /notes/:id/disable-password
  disablePassword: async (req, res) => {
    try {
      const { password } = req.body;
      
      const valid = await Note.verifyNotePassword(req.params.id, req.session.userId, password);
      if (!valid) {
        return res.status(400).json({ success: false, error: 'Password is incorrect' });
      }

      await Note.disablePassword(req.params.id, req.session.userId);
      delete req.session[`note_unlocked_${req.params.id}`];
      res.json({ success: true });
    } catch (err) {
      console.error('Disable password error:', err);
      res.status(500).json({ success: false });
    }
  },

  // GET /api/notes/search
  searchNotes: async (req, res) => {
    try {
      const { q, label } = req.query;
      const notes = await Note.findAllByUser(req.session.userId, { search: q, labelId: label });
      res.json({ success: true, notes });
    } catch (err) {
      console.error('Search error:', err);
      res.status(500).json({ success: false });
    }
  }
};
