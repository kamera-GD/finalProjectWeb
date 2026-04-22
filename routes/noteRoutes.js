const express = require('express');
const router = express.Router();
const noteController = require('../controllers/noteController');
const { isAuthenticated } = require('../middleware/auth');
const { uploadNoteImages } = require('../middleware/upload');

router.use(isAuthenticated);

router.get('/', noteController.index);
router.get('/new', noteController.newNote);
router.get('/:id/edit', noteController.editNote);
router.post('/:id/unlock', noteController.unlockNote);
router.put('/:id', noteController.autoSave);
router.post('/:id/delete', noteController.deleteNote);
router.post('/:id/pin', noteController.togglePin);
router.post('/:id/images', uploadNoteImages, noteController.uploadImages);
router.delete('/:id/images/:imageId', noteController.deleteImage);
router.post('/:id/labels', noteController.updateLabels);
router.post('/:id/enable-password', noteController.enablePassword);
router.post('/:id/change-password', noteController.changeNotePassword);
router.post('/:id/disable-password', noteController.disablePassword);

module.exports = router;
