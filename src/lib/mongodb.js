const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true, minlength: 3, maxlength: 50 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  googleDriveFolderId: { type: String, default: null },
  createdAt: { type: Date, default: Date.now },
  lastLogin: { type: Date },
  sessionToken: { type: String },
  starredFiles: [{ type: String }]
});

const FileMetadataSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  googleFileId: { type: String, required: true, unique: true },
  fileName: { type: String, required: true },
  fileHash: { type: String, required: false },
  mimeType: { type: String, required: true },
  size: { type: Number },
  parentFolderId: { type: String, default: 'root' },
  isStarred: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', UserSchema);
const FileMetadata = mongoose.model('FileMetadata', FileMetadataSchema);

const MONGODB_URI = process.env.MONGODB_URI;

async function connectMongoDB() {
  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI is not defined in .env');
  }
  await mongoose.connect(MONGODB_URI, {
    serverSelectionTimeoutMS: 15000,
    socketTimeoutMS: 45000,
  });
  console.log('MongoDB connected:', mongoose.connection.name);
}

function sanitizeInput(input) {
  if (!input) return '';
  return input.replace(/[<>$]/g, '');
}

module.exports = { connectMongoDB, User, FileMetadata, sanitizeInput };

module.exports = {
  connectMongoDB,
  User,
  FileMetadata,
  mongoose,
  sanitizeInput 
};