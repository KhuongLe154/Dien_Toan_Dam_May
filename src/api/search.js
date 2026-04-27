const express = require('express');
const { FileMetadata } = require('../lib/mongodb');
const { requireAuth } = require('../../middleware');

const router = express.Router();

router.get('/search', requireAuth, async (req, res) => {
  try {
    const query = req.query.q || '';
    
    const files = await FileMetadata.find({
      userId: req.session.userId,
      fileName: { $regex: query, $options: 'i' }
    }).sort({ createdAt: -1 });
    
    res.json({ files: files });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;