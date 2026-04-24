const User = require('../models/User');

module.exports = {
  // GET /profile
  getProfile: async (req, res) => {
    try {
      const user = await User.findById(req.session.userId);
      res.render('profile/view', { 
        title: 'Hồ sơ - Note Web',
        user 
      });
    } catch (err) {
      console.error('Profile error:', err);
      req.flash('error', 'Đã xảy ra lỗi');
      res.redirect('/notes');
    }
  },

  // GET /profile/edit
  getEditProfile: async (req, res) => {
    try {
      const user = await User.findById(req.session.userId);
      res.render('profile/edit', { 
        title: 'Chỉnh sửa hồ sơ - Note Web',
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
      req.flash('success', 'Cập nhật hồ sơ thành công');
      res.redirect('/profile');
    } catch (err) {
      console.error('Update profile error:', err);
      req.flash('error', 'Không thể cập nhật hồ sơ');
      res.redirect('/profile/edit');
    }
  },

  // GET /profile/change-password
  getChangePassword: (req, res) => {
    res.render('profile/change-password', { 
      title: 'Đổi mật khẩu - Note Web',
      error: req.flash('error'),
      success: req.flash('success')
    });
  },

  // POST /profile/change-password
  postChangePassword: async (req, res) => {
    try {
      const { currentPassword, newPassword, confirmNewPassword } = req.body;
      
      if (newPassword !== confirmNewPassword) {
        req.flash('error', 'Mật khẩu mới không khớp');
        return res.redirect('/profile/change-password');
      }

      if (newPassword.length < 6) {
        req.flash('error', 'Mật khẩu phải có ít nhất 6 ký tự');
        return res.redirect('/profile/change-password');
      }

      const user = await User.findById(req.session.userId);
      const valid = await User.verifyPassword(currentPassword, user.password_hash);
      
      if (!valid) {
        req.flash('error', 'Mật khẩu hiện tại không đúng');
        return res.redirect('/profile/change-password');
      }

      await User.changePassword(req.session.userId, newPassword);
      req.flash('success', 'Đổi mật khẩu thành công');
      res.redirect('/profile');
    } catch (err) {
      console.error('Change password error:', err);
      req.flash('error', 'Không thể đổi mật khẩu');
      res.redirect('/profile/change-password');
    }
  }
};
