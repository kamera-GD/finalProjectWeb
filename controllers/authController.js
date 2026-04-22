const User = require('../models/User');

module.exports = {
  // GET /auth/login
  getLogin: (req, res) => {
    if (req.session.userId) return res.redirect('/notes');
    res.render('auth/login', { 
      title: 'Login - NoteKeep',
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
        req.flash('error', 'Please enter both email and password');
        return res.redirect('/auth/login');
      }

      const user = await User.findByEmail(email);
      if (!user) {
        req.flash('error', 'Invalid email or password');
        return res.redirect('/auth/login');
      }

      const valid = await User.verifyPassword(password, user.password_hash);
      if (!valid) {
        req.flash('error', 'Invalid email or password');
        return res.redirect('/auth/login');
      }

      req.session.userId = user.id;
      res.redirect('/notes');
    } catch (err) {
      console.error('Login error:', err);
      req.flash('error', 'An error occurred. Please try again.');
      res.redirect('/auth/login');
    }
  },

  // GET /auth/register
  getRegister: (req, res) => {
    if (req.session.userId) return res.redirect('/notes');
    res.render('auth/register', { 
      title: 'Register - NoteKeep',
      error: req.flash ? req.flash('error') : null,
      layout: false
    });
  },

  // POST /auth/register
  postRegister: async (req, res) => {
    try {
      const { email, displayName, password, confirmPassword } = req.body;
      
      if (!email || !displayName || !password || !confirmPassword) {
        req.flash('error', 'All fields are required');
        return res.redirect('/auth/register');
      }

      if (password !== confirmPassword) {
        req.flash('error', 'Passwords do not match');
        return res.redirect('/auth/register');
      }

      if (password.length < 6) {
        req.flash('error', 'Password must be at least 6 characters');
        return res.redirect('/auth/register');
      }

      const existing = await User.findByEmail(email);
      if (existing) {
        req.flash('error', 'Email is already registered');
        return res.redirect('/auth/register');
      }

      const { id, activationToken } = await User.create({ email, displayName, password });
      
      // Auto-login after registration
      req.session.userId = id;
      
      // Store activation code in session so we can show it on screen
      req.session.activationCode = activationToken;
      
      req.flash('success', 'Registration successful! Please check the activation code shown on screen.');
      res.redirect('/notes');
    } catch (err) {
      console.error('Register error:', err);
      req.flash('error', 'An error occurred. Please try again.');
      res.redirect('/auth/register');
    }
  },

  // GET /auth/activate/:token
  activate: async (req, res) => {
    try {
      const { token } = req.params;
      const success = await User.activate(token);
      
      if (success) {
        req.flash('success', 'Account activated successfully!');
      } else {
        req.flash('error', 'Invalid or expired activation link');
      }
      res.redirect('/notes');
    } catch (err) {
      console.error('Activation error:', err);
      req.flash('error', 'An error occurred');
      res.redirect('/notes');
    }
  },

  // GET /auth/forgot-password
  getForgotPassword: (req, res) => {
    res.render('auth/forgot-password', { 
      title: 'Forgot Password - NoteKeep',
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
        req.flash('error', 'No account found with that email');
        return res.redirect('/auth/forgot-password');
      }

      const resetToken = await User.setResetToken(email);
      
      // Display the OTP code on screen instead of sending email
      res.render('auth/forgot-password', {
        title: 'Forgot Password - NoteKeep',
        error: null,
        success: ['Your OTP code has been generated'],
        otpCode: resetToken,
        email: email,
        layout: false
      });
    } catch (err) {
      console.error('Forgot password error:', err);
      req.flash('error', 'An error occurred');
      res.redirect('/auth/forgot-password');
    }
  },

  // GET /auth/reset-password
  getResetPassword: (req, res) => {
    const { email } = req.query;
    res.render('auth/reset-password', { 
      title: 'Reset Password - NoteKeep',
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
        req.flash('error', 'Passwords do not match');
        return res.redirect(`/auth/reset-password?email=${email}`);
      }

      if (password.length < 6) {
        req.flash('error', 'Password must be at least 6 characters');
        return res.redirect(`/auth/reset-password?email=${email}`);
      }

      const user = await User.verifyResetToken(email, otp);
      if (!user) {
        req.flash('error', 'Invalid or expired OTP code');
        return res.redirect(`/auth/reset-password?email=${email}`);
      }

      await User.resetPassword(email, password);
      req.flash('success', 'Password reset successfully! Please login with your new password.');
      res.redirect('/auth/login');
    } catch (err) {
      console.error('Reset password error:', err);
      req.flash('error', 'An error occurred');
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
