const express = require('express');
const { FileMetadata } = require('../lib/mongodb');
const { requireAuth } = require('../../middleware');
const crypto = require('crypto');

const router = express.Router();

// Lấy danh sách file (đã có)
router.get('/files', requireAuth, async (req, res) => {
  try {
    const files = await FileMetadata.find({ userId: req.session.userId }).sort({ createdAt: -1 });
    res.json({ files });
  } catch (err) {
    console.error('List files error:', err);
    res.status(500).json({ error: err.message });
  }
});

// THÊM API TẠO THƯ MỤC MỚI
router.post('/folder', requireAuth, async (req, res) => {
  try {
    const { folderName, parentId } = req.body;
    
    if (!folderName || folderName.trim() === '') {
      return res.status(400).json({ error: 'Folder name is required' });
    }
    
    // Kiểm tra tên thư mục đã tồn tại chưa
    const existingFolder = await FileMetadata.findOne({
      userId: req.session.userId,
      fileName: folderName,
      mimeType: 'application/vnd.google-apps.folder'
    });
    
    if (existingFolder) {
      return res.status(400).json({ error: 'A folder with this name already exists' });
    }
    
    // Tạo ID duy nhất cho thư mục
    const folderId = 'folder_' + Date.now() + '_' + crypto.randomBytes(4).toString('hex');
    
    // Lưu thông tin thư mục vào database
    const newFolder = new FileMetadata({
      userId: req.session.userId,
      fileName: folderName,
      googleFileId: folderId,
      mimeType: 'application/vnd.google-apps.folder',
      parentFolderId: parentId || 'root',
      size: 0,
      fileHash: null
    });
    
    await newFolder.save();
    
    res.json({ 
      success: true, 
      message: 'Folder created successfully',
      folder: { 
        id: folderId, 
        name: folderName 
      }
    });
  } catch (error) {
    console.error('Create folder error:', error);
    res.status(500).json({ error: error.message || 'Failed to create folder' });
  }
});

// THÊM API XÓA THƯ MỤC (tuỳ chọn)
router.delete('/folder/:folderId', requireAuth, async (req, res) => {
  try {
    const folderId = req.params.folderId;
    
    // Tìm và xóa thư mục
    const folder = await FileMetadata.findOne({
      googleFileId: folderId,
      userId: req.session.userId,
      mimeType: 'application/vnd.google-apps.folder'
    });
    
    if (!folder) {
      return res.status(404).json({ error: 'Folder not found' });
    }
    
    // Xóa thư mục
    await FileMetadata.deleteOne({ _id: folder._id });
    
    // Tuỳ chọn: Xóa tất cả file bên trong thư mục
    // await FileMetadata.deleteMany({ parentFolderId: folderId, userId: req.session.userId });
    
    res.json({ success: true, message: 'Folder deleted successfully' });
  } catch (error) {
    console.error('Delete folder error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;