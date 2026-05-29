// DOM Elements
const registerForm = document.getElementById('registerForm');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const locationInput = document.getElementById('location');
const phoneInput = document.getElementById('phone');
const registerMessage = document.getElementById('registerMessage');

// Register form handler
registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const location = locationInput.value.trim();
    const phone = phoneInput.value.trim();

    // Validation
    if (!name || !email || !password) {
        showMessage('Please fill in all required fields', 'error');
        return;
    }

    if (password.length < 6) {
        showMessage('Password must be at least 6 characters', 'error');
        return;
    }

    try {
        const response = await authAPI.register(name, email, password, location, phone);
        
        // Store token and user info
        setToken(response.token);
        setUser(response.user);

        showMessage('Registration successful! Redirecting...', 'success');
        
        // Redirect after 1 second
        setTimeout(() => {
            window.location.href = '/';
        }, 1000);
    } catch (error) {
        showMessage(error.message || 'Registration failed', 'error');
    }
});

// Show message
function showMessage(text, type) {
    registerMessage.textContent = text;
    registerMessage.className = `message ${type}`;
}
