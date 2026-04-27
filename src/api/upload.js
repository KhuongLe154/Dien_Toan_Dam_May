const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { FileMetadata } = require('../lib/mongodb');
const { requireAuth } = require('../../middleware');

const router = express.Router();

const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, unique + '-' + file.originalname);
  }
});

const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } });

router.post('/upload', requireAuth, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    
    const fileBuffer = fs.readFileSync(req.file.path);
    const hash = crypto.createHash('sha256').update(fileBuffer).digest('hex');
    
    const metadata = new FileMetadata({
      userId: req.session.userId,
      fileName: req.file.originalname,
      googleFileId: req.file.filename,
      fileHash: hash,
      mimeType: req.file.mimetype,
      size: req.file.size,
      parentFolderId: 'root'
    });
    
    await metadata.save();
    console.log('✅ Uploaded:', req.file.originalname);
    
    res.json({ success: true, message: 'Upload successful' });
  } catch (err) {
    console.error('❌ Upload error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;