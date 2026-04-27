const express = require('express');
const path = require('path');
const fs = require('fs');
const { FileMetadata } = require('../lib/mongodb');
const { requireAuth } = require('../../middleware');

const router = express.Router();

router.get('/download/:fileId', requireAuth, async (req, res) => {
  try {
    const file = await FileMetadata.findOne({ googleFileId: req.params.fileId, userId: req.session.userId });
    if (!file) return res.status(404).json({ error: 'File not found' });

    const filePath = path.join(__dirname, '../../uploads', file.googleFileId);
    if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'File not found on server' });

    res.setHeader('X-File-Hash', file.fileHash);
    res.download(filePath, file.fileName);
  } catch (err) {
    console.error('Download error:', err);
    res.status(500).json({ error: err.message });
  }
});

router.get('/hash/:fileId', requireAuth, async (req, res) => {
  try {
    const file = await FileMetadata.findOne({ googleFileId: req.params.fileId, userId: req.session.userId });
    if (!file) return res.status(404).json({ error: 'File not found' });
    res.json({ hash: file.fileHash, fileName: file.fileName });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;