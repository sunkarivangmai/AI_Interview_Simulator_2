const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const {
  uploadAndParseResume,
  getUserResumes,
} = require('../controllers/resumeController');
const { protect } = require('../middlewares/authMiddleware');

// Storage configuration for Multer
const storage = multer.diskStorage({
  destination(req, file, cb) {
    const uploadDir = path.join(__dirname, '../uploads');
    const fs = require('fs');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename(req, file, cb) {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({
  storage,
  fileFilter(req, file, cb) {
    if (file.mimetype === 'application/pdf' || file.originalname.endsWith('.pdf')) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  },
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

router.use(protect);
router.post('/upload', upload.single('resume'), uploadAndParseResume);
router.get('/', getUserResumes);

module.exports = router;
