function render(csrfToken) {
  return `
    <div class="auth-container">
        <div class="auth-card">
            <h1 class="auth-title">Sign in</h1>
            <form id="loginForm">
                <div class="form-group">
                    <input type="text" id="username" name="username" placeholder="Username" required>
                </div>
                <div class="form-group">
                    <input type="password" id="password" name="password" placeholder="Password" required>
                </div>
                <button type="submit" class="btn">Sign in</button>
            </form>
            <div class="auth-link">
                Don't have an account? <a href="/register">Create account</a>
            </div>
        </div>
    </div>
    <script>
        document.getElementById('loginForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            
            try {
                const response = await fetch('/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, password })
                });
                
                const data = await response.json();
                if (response.ok && data.success) {
                    window.location.href = data.redirect;
                } else {
                    showToast(data.error || 'Login failed', true);
                }
            } catch (error) {
                showToast('Network error', true);
            }
        });
    </script>
  `;
}

module.exports = { render };