const express = require('express');
const path = require('path');
const fs = require('fs');
const { FileMetadata } = require('../lib/mongodb');
const { requireAuth } = require('../../middleware');

const router = express.Router();

router.delete('/delete/:fileId', requireAuth, async (req, res) => {
  try {
    const fileId = req.params.fileId;
    
    const item = await FileMetadata.findOne({ googleFileId: fileId, userId: req.session.userId });
    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }
    
    const isFolder = item.mimeType === 'application/vnd.google-apps.folder';
    
    // Nếu là file, xóa file vật lý
    if (!isFolder) {
      const uploadDir = path.join(__dirname, '../../uploads');
      const filePath = path.join(uploadDir, item.googleFileId);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } else {
      // Nếu là thư mục, xóa tất cả file con bên trong (tuỳ chọn)
      await FileMetadata.deleteMany({ parentFolderId: fileId, userId: req.session.userId });
    }
    
    // Xóa metadata
    await FileMetadata.deleteOne({ _id: item._id });
    
    res.json({ success: true, message: isFolder ? 'Folder deleted successfully' : 'File deleted successfully' });
  } catch (err) {
    console.error('Delete error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;