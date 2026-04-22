const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload directories exist
const uploadDir = path.join(__dirname, '..', 'public', 'uploads');
const avatarDir = path.join(uploadDir, 'avatars');
const noteImgDir = path.join(uploadDir, 'notes');

[uploadDir, avatarDir, noteImgDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Avatar upload
const avatarStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, avatarDir),
  filename: (req, file, cb) => {
    const uniqueName = `avatar_${req.session.userId}_${Date.now()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

// Note image upload
const noteImageStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, noteImgDir),
  filename: (req, file, cb) => {
    const uniqueName = `note_${Date.now()}_${Math.round(Math.random() * 1e6)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|gif|webp|svg/;
  const extname = allowed.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowed.test(file.mimetype);
  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'), false);
  }
};

const uploadAvatar = multer({
  storage: avatarStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter
}).single('avatar');

const uploadNoteImages = multer({
  storage: noteImageStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter
}).array('images', 10);

module.exports = { uploadAvatar, uploadNoteImages };
