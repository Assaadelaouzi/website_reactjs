/**
 * Upload Routes
 * POST /upload - Upload PDF file
 */

const express = require('express');
const path = require('path');
const multer = require('multer');

const { authMiddleware } = require('../middleware/auth');
const { validateUploadType } = require('../utils/validators');
const {
  notesFolder,
  inventaireFolder,
  bulletinFolder,
  uploadTypesFolders,
} = require('../config/paths');

const router = express.Router();

// Multer storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const type = req.body.type;
    let folder;

    switch (type) {
      case 'inventaire':
        folder = inventaireFolder;
        break;
      case 'bulletin_souscription':
        folder = bulletinFolder;
        break;
      case 'note_information':
      default:
        folder = notesFolder;
        break;
    }

    cb(null, folder);
  },

  filename: (req, file, cb) => {
    const timestamp = Date.now();
    // Clean filename (remove spaces + special chars)
    const cleanName = file.originalname
      .replace(/\s+/g, '_')
      .replace(/[^\w.-]/g, '');

    const uniqueName = `${timestamp}-${cleanName}`;
    cb(null, uniqueName);
  },
});

// Multer upload configuration
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (req, file, cb) => {
    // Validate MIME type
    if (file.mimetype !== 'application/pdf') {
      cb(new Error('Only PDF files are allowed'));
      return;
    }

    // Validate file extension
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext !== '.pdf') {
      cb(new Error('Invalid file extension'));
      return;
    }

    cb(null, true);
  },
});

/**
 * POST /upload
 * Upload PDF file
 */
router.post('/', authMiddleware, upload.single('pdf'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const type = req.body.type;

    // Validate upload type
    if (!validateUploadType(type)) {
      return res.status(400).json({ message: 'Invalid upload type' });
    }

    const folderName = uploadTypesFolders[type] || uploadTypesFolders.note_information;
    const fileUrl = `${req.protocol}://${req.get(
      'host'
    )}/data/${folderName}/${req.file.filename}`;

    res.json({
      message: 'File uploaded successfully',
      url: fileUrl,
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: 'Upload failed' });
  }
});

module.exports = router;
