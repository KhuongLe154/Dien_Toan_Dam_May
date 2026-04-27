require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const mongoose = require('mongoose');

// Import hàm kết nối và models
const { connectMongoDB, User, FileMetadata } = require('./src/lib/mongodb');

const app = express();
const PORT = process.env.PORT || 8080;

// HÀM KHỞI ĐỘNG SERVER SAU KHI DB ĐÃ SẴN SÀNG
async function startServer() {
  try {
    // 1. Kết nối MongoDB
    await connectMongoDB();
    console.log('✅ MongoDB connected');

    // 2. Middleware
    app.use(express.json({ limit: '50mb' }));
    app.use(express.urlencoded({ extended: true }));
    app.use(cookieParser());

    // 3. Session store với MongoDB
    app.use(session({
      secret: process.env.SESSION_SECRET || 'fallback_secret',
      resave: false,
      saveUninitialized: false,
      store: MongoStore.create({ 
        mongoUrl: process.env.MONGODB_URI,
        ttl: 24 * 60 * 60
      }),
      cookie: { maxAge: 24 * 60 * 60 * 1000 }
    }));

    // 4. Routes
    const layout = require('./src/app/layout');
    const auth = require('./src/api/auth');
    const upload = require('./src/api/upload');
    const download = require('./src/api/download');
    const folder = require('./src/api/folder');
    const deleteApi = require('./src/api/delete');
    const search = require('./src/api/search');
    const star = require('./src/api/star');

    app.use('/api/auth', auth);
    app.use('/api', upload);
    app.use('/api', download);
    app.use('/api', folder);
    app.use('/api', deleteApi);
    app.use('/api', search);
    app.use('/api', star);
    app.use('/', layout);

    // 5. Khởi động server
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err);
    process.exit(1);
  }
}

startServer();