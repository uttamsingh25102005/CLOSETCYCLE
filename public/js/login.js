// DOM Elements
const loginForm = document.getElementById('loginForm');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const loginMessage = document.getElementById('loginMessage');

// Login form handler
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    // Validation
    if (!email || !password) {
        showMessage('Please fill in all fields', 'error');
        return;
    }

    try {
        const response = await authAPI.login(email, password);
        
        // Store token and user info
        setToken(response.token);
        setUser(response.user);

        showMessage('Login successful! Redirecting...', 'success');
        
        // Redirect after 1 second
        setTimeout(() => {
            window.location.href = '/';
        }, 1000);
    } catch (error) {
        showMessage(error.message || 'Login failed', 'error');
    }
});

// Show message
function showMessage(text, type) {
    loginMessage.textContent = text;
    loginMessage.className = `message ${type}`;
}
