const express = require('express');
const router = express.Router();
const labelController = require('../controllers/labelController');
const { isAuthenticated } = require('../middleware/auth');

router.use(isAuthenticated);

router.get('/', labelController.index);
router.post('/', labelController.create);
router.put('/:id', labelController.update);
router.delete('/:id', labelController.delete);

module.exports = router;
