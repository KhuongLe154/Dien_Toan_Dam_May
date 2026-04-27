const express = require('express');
const router = express.Router();

// Import các module cần thiết
const { requireAuth } = require('../../middleware');

// Import các trang riêng
const loginPage = require('./login');
const registerPage = require('./register');
const dashboardPage = require('./dashboard');

// Hàm render HTML chính
function renderHTML(title, content, csrfToken, user = null) {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta http-equiv="Cache-Control" content="no-cache, no-store, must-revalidate">
    <meta http-equiv="Pragma" content="no-cache">
    <meta http-equiv="Expires" content="0">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title} | Google Drive Clone</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;700&display=swap" rel="stylesheet">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Google Sans', 'Roboto', Arial, sans-serif; background: #ffffff; color: #202124; }
        .header { background: white; border-bottom: 1px solid #e0e0e0; padding: 12px 24px; position: sticky; top: 0; z-index: 100; display: flex; justify-content: space-between; align-items: center; }
        .logo { display: flex; align-items: center; gap: 12px; font-size: 22px; font-weight: 500; color: #202124; text-decoration: none; }
        .container { max-width: 1400px; margin: 0 auto; padding: 0 24px; }
        .footer { text-align: center; padding: 24px; color: #5f6368; font-size: 12px; border-top: 1px solid #e0e0e0; margin-top: 48px; }
        .toast-message { position: fixed; bottom: 24px; right: 24px; padding: 12px 24px; background: #323232; color: white; border-radius: 4px; z-index: 1000; animation: fadeIn 0.3s ease; }
        @keyframes fadeIn { from { opacity: 0; transform: translateX(100%); } to { opacity: 1; transform: translateX(0); } }
        .btn { padding: 8px 16px; background: #1a73e8; color: white; border: none; border-radius: 4px; cursor: pointer; }
        .btn-secondary { background: transparent; color: #1a73e8; border: 1px solid #dadce0; padding: 6px 12px; }
        .auth-container { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: white; }
        .auth-card { width: 100%; max-width: 400px; padding: 48px 40px; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.12); }
        .auth-title { font-size: 24px; font-weight: 400; margin-bottom: 32px; }
        .form-group { margin-bottom: 24px; }
        .form-group input { width: 100%; padding: 12px 16px; border: 1px solid #dadce0; border-radius: 4px; font-size: 16px; }
        .auth-link { text-align: center; margin-top: 24px; color: #5f6368; }
        .dashboard-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 32px; padding: 20px 0; }
        .search-bar { display: flex; gap: 12px; flex: 1; max-width: 600px; }
        .search-bar input { flex: 1; padding: 12px 16px; border: 1px solid #dadce0; border-radius: 24px; }
        .upload-area { border: 2px dashed #dadce0; border-radius: 8px; padding: 48px; text-align: center; margin-bottom: 32px; cursor: pointer; transition: all 0.2s; }
        .upload-area:hover { border-color: #1a73e8; background: #f8f9fa; }
        .file-list { background: white; border-radius: 8px; border: 1px solid #e0e0e0; overflow: hidden; }
        .file-item { display: flex; align-items: center; justify-content: space-between; padding: 12px 24px; border-bottom: 1px solid #f0f0f0; }
        .file-item:hover { background: #f8f9fa; }
        .file-info { display: flex; align-items: center; gap: 16px; flex: 1; }
        .hash-badge { font-size: 11px; color: #5f6368; font-family: monospace; cursor: pointer; padding: 4px 8px; border-radius: 4px; }
        .hash-badge:hover { background: #e8eaed; }
    </style>
</head>
<body>
    ${user ? `
    <header class="header">
        <a href="/dashboard" class="logo">
            <span>📁 Google Drive Clone</span>
        </a>
        <div style="display: flex; gap: 16px; align-items: center;">
            <span>Welcome, ${user.username}</span>
            <button onclick="logout()" class="btn-secondary" style="width: auto; padding: 8px 16px;">Logout</button>
        </div>
    </header>
    ` : ''}
    
    <main>
        ${content}
    </main>
    
    <footer class="footer">
        Copyright © 2026 Cao Phương Ngân - Lê Phạm Đăng Khương
    </footer>
    
    <input type="hidden" id="csrfToken" value="${csrfToken}">
    
    <script>
        function showToast(message, isError = false) {
            const toast = document.createElement('div');
            toast.className = 'toast-message';
            toast.style.background = isError ? '#d32f2f' : '#323232';
            toast.textContent = message;
            document.body.appendChild(toast);
            setTimeout(() => toast.remove(), 3000);
        }
        
        async function logout() {
            const response = await fetch('/api/auth/logout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });
            if (response.ok) {
                window.location.href = '/login';
            }
        }
        
        function getCSRFToken() {
            return document.getElementById('csrfToken')?.value || '';
        }
    </script>
</body>
</html>
  `;
}

// ============ TRANG LOGIN ============
router.get('/login', (req, res) => {
  if (req.session && req.session.userId) {
    return res.redirect('/dashboard');
  }
  const csrfToken = req.session.csrfToken || '';
  const content = loginPage.render(csrfToken);
  res.send(renderHTML('Login', content, csrfToken, null));
});

// ============ TRANG REGISTER ============
router.get('/register', (req, res) => {
  if (req.session && req.session.userId) {
    return res.redirect('/dashboard');
  }
  const csrfToken = req.session.csrfToken || '';
  const content = registerPage.render(csrfToken);
  res.send(renderHTML('Register', content, csrfToken, null));
});

// ============ TRANG DASHBOARD ============
router.get('/dashboard', requireAuth, async (req, res) => {
  const csrfToken = req.session.csrfToken || '';
  const user = { username: req.session.username };
  const content = await dashboardPage.render(csrfToken, req.session.userId);
  res.send(renderHTML('Dashboard', content, csrfToken, user));
});

module.exports = router;