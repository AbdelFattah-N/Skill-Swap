const multer = require('multer');

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2 MB

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      const err = new Error('Only JPEG, PNG, and WebP images are allowed');
      err.statusCode = 400;
      return cb(err, false);
    }
    return cb(null, true);
  },
});

const uploadAvatarMiddleware = (req, res, next) => {
  upload.single('avatar')(req, res, (err) => {
    if (!err) return next();

    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          success: false,
          message: 'Image file size must not exceed 2 MB',
        });
      }
      return res.status(400).json({
        success: false,
        message: err.message || 'File upload error',
      });
    }

    return res.status(err.statusCode || 400).json({
      success: false,
      message: err.message || 'Invalid file upload',
    });
  });
};

module.exports = {
  uploadAvatarMiddleware,
  MAX_FILE_SIZE,
  ALLOWED_MIME_TYPES,
};
