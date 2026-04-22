const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profileController');
const { isAuthenticated } = require('../middleware/auth');
const { uploadAvatar } = require('../middleware/upload');

router.use(isAuthenticated);

router.get('/', profileController.getProfile);
router.get('/edit', profileController.getEditProfile);
router.post('/edit', uploadAvatar, profileController.postEditProfile);
router.get('/change-password', profileController.getChangePassword);
router.post('/change-password', profileController.postChangePassword);

module.exports = router;
