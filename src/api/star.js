const express = require('express');
const { FileMetadata } = require('../lib/mongodb');
const { requireAuth } = require('../../middleware');

const router = express.Router();

router.post('/star/:fileId', requireAuth, async (req, res) => {
  try {
    const file = await FileMetadata.findOne({ googleFileId: req.params.fileId, userId: req.session.userId });
    if (!file) return res.status(404).json({ error: 'File not found' });
    file.isStarred = !file.isStarred;
    await file.save();
    res.json({ success: true, isStarred: file.isStarred });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/starred', requireAuth, async (req, res) => {
  try {
    const files = await FileMetadata.find({ userId: req.session.userId, isStarred: true });
    res.json({ files });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;