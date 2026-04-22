const User = require('../models/User');

module.exports = {
  // GET /profile
  getProfile: async (req, res) => {
    try {
      const user = await User.findById(req.session.userId);
      res.render('profile/view', { 
        title: 'My Profile - NoteKeep',
        user 
      });
    } catch (err) {
      console.error('Profile error:', err);
      req.flash('error', 'An error occurred');
      res.redirect('/notes');
    }
  },

  // GET /profile/edit
  getEditProfile: async (req, res) => {
    try {
      const user = await User.findById(req.session.userId);
      res.render('profile/edit', { 
        title: 'Edit Profile - NoteKeep',
        user,
        error: req.flash('error'),
        success: req.flash('success')
      });
    } catch (err) {
      console.error('Edit profile error:', err);
      res.redirect('/profile');
    }
  },

  // POST /profile/edit
  postEditProfile: async (req, res) => {
    try {
      const { displayName } = req.body;
      const avatar = req.file ? `/uploads/avatars/${req.file.filename}` : null;
      
      await User.updateProfile(req.session.userId, { displayName, avatar });
      req.flash('success', 'Profile updated successfully');
      res.redirect('/profile');
    } catch (err) {
      console.error('Update profile error:', err);
      req.flash('error', 'Failed to update profile');
      res.redirect('/profile/edit');
    }
  },

  // GET /profile/change-password
  getChangePassword: (req, res) => {
    res.render('profile/change-password', { 
      title: 'Change Password - NoteKeep',
      error: req.flash('error'),
      success: req.flash('success')
    });
  },

  // POST /profile/change-password
  postChangePassword: async (req, res) => {
    try {
      const { currentPassword, newPassword, confirmNewPassword } = req.body;
      
      if (newPassword !== confirmNewPassword) {
        req.flash('error', 'New passwords do not match');
        return res.redirect('/profile/change-password');
      }

      if (newPassword.length < 6) {
        req.flash('error', 'Password must be at least 6 characters');
        return res.redirect('/profile/change-password');
      }

      const user = await User.findById(req.session.userId);
      const valid = await User.verifyPassword(currentPassword, user.password_hash);
      
      if (!valid) {
        req.flash('error', 'Current password is incorrect');
        return res.redirect('/profile/change-password');
      }

      await User.changePassword(req.session.userId, newPassword);
      req.flash('success', 'Password changed successfully');
      res.redirect('/profile');
    } catch (err) {
      console.error('Change password error:', err);
      req.flash('error', 'Failed to change password');
      res.redirect('/profile/change-password');
    }
  }
};
