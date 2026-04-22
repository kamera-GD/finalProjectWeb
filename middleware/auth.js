const User = require('../models/User');

module.exports = {
  isAuthenticated: (req, res, next) => {
    if (req.session && req.session.userId) {
      return next();
    }
    return res.redirect('/auth/login');
  },

  loadUser: async (req, res, next) => {
    if (req.session && req.session.userId) {
      try {
        const user = await User.findById(req.session.userId);
        if (user) {
          res.locals.currentUser = user;
          res.locals.preferences = user.preferences 
            ? (typeof user.preferences === 'string' ? JSON.parse(user.preferences) : user.preferences) 
            : { fontSize: 'medium', noteColor: '#ffffff', theme: 'light' };
        }
      } catch (err) {
        console.error('Error loading user:', err);
      }
    }
    next();
  }
};
