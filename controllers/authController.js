const User = require('../models/User');

module.exports = {
  // GET /auth/login
  getLogin: (req, res) => {
    if (req.session.userId) return res.redirect('/notes');
    res.render('auth/login', { 
      title: 'Đăng nhập - Note Web',
      error: req.flash ? req.flash('error') : null,
      success: req.flash ? req.flash('success') : null,
      layout: false
    });
  },

  // POST /auth/login
  postLogin: async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        req.flash('error', 'Vui lòng nhập email và mật khẩu');
        return res.redirect('/auth/login');
      }

      const user = await User.findByEmail(email);
      if (!user) {
        req.flash('error', 'Email hoặc mật khẩu không đúng');
        return res.redirect('/auth/login');
      }

      const valid = await User.verifyPassword(password, user.password_hash);
      if (!valid) {
        req.flash('error', 'Email hoặc mật khẩu không đúng');
        return res.redirect('/auth/login');
      }

      req.session.userId = user.id;
      res.redirect('/notes');
    } catch (err) {
      console.error('Login error:', err);
      req.flash('error', 'Đã xảy ra lỗi. Vui lòng thử lại.');
      res.redirect('/auth/login');
    }
  },

  // GET /auth/register
  getRegister: (req, res) => {
    if (req.session.userId) return res.redirect('/notes');
    res.render('auth/register', { 
      title: 'Đăng ký - Note Web',
      error: req.flash ? req.flash('error') : null,
      layout: false
    });
  },

  // POST /auth/register
  postRegister: async (req, res) => {
    try {
      const { email, displayName, password, confirmPassword } = req.body;
      
      if (!email || !displayName || !password || !confirmPassword) {
        req.flash('error', 'Tất cả các trường là bắt buộc');
        return res.redirect('/auth/register');
      }

      if (password !== confirmPassword) {
        req.flash('error', 'Mật khẩu không khớp');
        return res.redirect('/auth/register');
      }

      if (password.length < 6) {
        req.flash('error', 'Mật khẩu phải có ít nhất 6 ký tự');
        return res.redirect('/auth/register');
      }

      const existing = await User.findByEmail(email);
      if (existing) {
        req.flash('error', 'Email này đã được đăng ký');
        return res.redirect('/auth/register');
      }

      const { id, activationToken } = await User.create({ email, displayName, password });
      
      // Auto-login after registration
      req.session.userId = id;
      
      // Store activation code in session so we can show it on screen
      req.session.activationCode = activationToken;
      
      req.flash('success', 'Đăng ký thành công! Vui lòng kiểm tra mã kích hoạt hiển thị trên màn hình.');
      res.redirect('/notes');
    } catch (err) {
      console.error('Register error:', err);
      req.flash('error', 'Đã xảy ra lỗi. Vui lòng thử lại.');
      res.redirect('/auth/register');
    }
  },

  // GET /auth/activate/:token
  activate: async (req, res) => {
    try {
      const { token } = req.params;
      const success = await User.activate(token);
      
      if (success) {
        req.flash('success', 'Tài khoản đã được kích hoạt thành công!');
      } else {
        req.flash('error', 'Liên kết kích hoạt không hợp lệ hoặc đã hết hạn');
      }
      res.redirect('/notes');
    } catch (err) {
      console.error('Activation error:', err);
      req.flash('error', 'Đã xảy ra lỗi');
      res.redirect('/notes');
    }
  },

  // GET /auth/forgot-password
  getForgotPassword: (req, res) => {
    res.render('auth/forgot-password', { 
      title: 'Quên mật khẩu - Note Web',
      error: req.flash ? req.flash('error') : null,
      success: req.flash ? req.flash('success') : null,
      otpCode: null,
      email: null,
      layout: false
    });
  },

  // POST /auth/forgot-password
  postForgotPassword: async (req, res) => {
    try {
      const { email } = req.body;
      const user = await User.findByEmail(email);
      
      if (!user) {
        req.flash('error', 'Không tìm thấy tài khoản với email này');
        return res.redirect('/auth/forgot-password');
      }

      const resetToken = await User.setResetToken(email);
      
      // Display the OTP code on screen instead of sending email
      res.render('auth/forgot-password', {
        title: 'Quên mật khẩu - Note Web',
        error: null,
        success: ['Mã OTP đã được tạo'],
        otpCode: resetToken,
        email: email,
        layout: false
      });
    } catch (err) {
      console.error('Forgot password error:', err);
      req.flash('error', 'Đã xảy ra lỗi');
      res.redirect('/auth/forgot-password');
    }
  },

  // GET /auth/reset-password
  getResetPassword: (req, res) => {
    const { email } = req.query;
    res.render('auth/reset-password', { 
      title: 'Đặt lại mật khẩu - Note Web',
      error: req.flash ? req.flash('error') : null,
      email: email || '',
      layout: false
    });
  },

  // POST /auth/reset-password
  postResetPassword: async (req, res) => {
    try {
      const { email, otp, password, confirmPassword } = req.body;
      
      if (password !== confirmPassword) {
        req.flash('error', 'Mật khẩu không khớp');
        return res.redirect(`/auth/reset-password?email=${email}`);
      }

      if (password.length < 6) {
        req.flash('error', 'Mật khẩu phải có ít nhất 6 ký tự');
        return res.redirect(`/auth/reset-password?email=${email}`);
      }

      const user = await User.verifyResetToken(email, otp);
      if (!user) {
        req.flash('error', 'Mã OTP không hợp lệ hoặc đã hết hạn');
        return res.redirect(`/auth/reset-password?email=${email}`);
      }

      await User.resetPassword(email, password);
      req.flash('success', 'Đặt lại mật khẩu thành công! Vui lòng đăng nhập bằng mật khẩu mới.');
      res.redirect('/auth/login');
    } catch (err) {
      console.error('Reset password error:', err);
      req.flash('error', 'Đã xảy ra lỗi');
      res.redirect('/auth/forgot-password');
    }
  },

  // GET /auth/logout
  logout: (req, res) => {
    req.session.destroy(() => {
      res.redirect('/auth/login');
    });
  }
};
