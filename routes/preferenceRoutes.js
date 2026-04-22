const express = require('express');
const router = express.Router();
const preferenceController = require('../controllers/preferenceController');
const { isAuthenticated } = require('../middleware/auth');

router.use(isAuthenticated);

router.get('/', preferenceController.getPreferences);
router.post('/', preferenceController.updatePreferences);

module.exports = router;
