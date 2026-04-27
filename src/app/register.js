function render(csrfToken) {
  return `
    <div class="auth-container">
        <div class="auth-card">
            <h1 class="auth-title">Create account</h1>
            <form id="registerForm">
                <div class="form-group">
                    <input type="text" id="username" name="username" placeholder="Username (3-50 chars, letters, numbers, underscore)" required>
                </div>
                <div class="form-group">
                    <input type="email" id="email" name="email" placeholder="Email" required>
                </div>
                <div class="form-group">
                    <input type="password" id="password" name="password" placeholder="Password (min 8 characters)" required>
                </div>
                <div class="form-group">
                    <input type="password" id="confirmPassword" name="confirmPassword" placeholder="Confirm password" required>
                </div>
                <button type="submit" class="btn">Create account</button>
            </form>
            <div class="auth-link">
                Already have an account? <a href="/login">Sign in</a>
            </div>
        </div>
    </div>
    <script>
        document.getElementById('registerForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('username').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            
            if (password !== confirmPassword) {
                showToast('Passwords do not match', true);
                return;
            }
            
            if (password.length < 8) {
                showToast('Password must be at least 8 characters', true);
                return;
            }
            
            try {
                const response = await fetch('/api/auth/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, email, password })
                });
                
                const data = await response.json();
                if (response.ok && data.success) {
                    window.location.href = data.redirect;
                } else {
                    showToast(data.error || 'Registration failed', true);
                }
            } catch (error) {
                showToast('Network error', true);
            }
        });
    </script>
  `;
}

module.exports = { render };