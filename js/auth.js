// API Base URL - Update this to your backend server URL
const API_BASE_URL = 'http://localhost:3000';

// Show/Hide tabs
function showTab(tabName) {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const tabButtons = document.querySelectorAll('.tab-btn');

    tabButtons.forEach(btn => btn.classList.remove('active'));

    if (tabName === 'login') {
        loginForm.classList.remove('hidden');
        registerForm.classList.add('hidden');
        tabButtons[0].classList.add('active');
    } else {
        loginForm.classList.add('hidden');
        registerForm.classList.remove('hidden');
        tabButtons[1].classList.add('active');
    }

    // Clear messages
    document.getElementById('loginMessage').style.display = 'none';
    document.getElementById('registerMessage').style.display = 'none';
}

// Handle Login
document.getElementById('loginForm').addEventListener('submit', function (e) {
    e.preventDefault();

    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    const messageDiv = document.getElementById('loginMessage');

    // Show loading state
    messageDiv.textContent = 'Logging in...';
    messageDiv.className = 'message';
    messageDiv.style.display = 'block';

    // Make API call to login endpoint
    fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, password })
    })
        .then(response => {
            if (!response.ok) {
                return response.json().then(err => {
                    throw new Error(err.message || 'Login failed');
                });
            }
            return response.json();
        })
        .then(data => {
            // Store JWT token and user info
            localStorage.setItem('token', data.token);
            localStorage.setItem('userId', data.user_id);
            localStorage.setItem('username', data.username);

            messageDiv.textContent = 'Login successful! Redirecting...';
            messageDiv.className = 'message success';

            // Redirect to dashboard
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1000);
        })
        .catch(error => {
            messageDiv.textContent = error.message || 'Login failed. Please check your credentials.';
            messageDiv.className = 'message error';
        });
});

// Handle Registration
document.getElementById('registerForm').addEventListener('submit', function (e) {
    e.preventDefault();

    const username = document.getElementById('registerUsername').value;
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const messageDiv = document.getElementById('registerMessage');

    // Validate passwords match
    if (password !== confirmPassword) {
        messageDiv.textContent = 'Passwords do not match!';
        messageDiv.className = 'message error';
        messageDiv.style.display = 'block';
        return;
    }

    // Show loading state
    messageDiv.textContent = 'Creating account...';
    messageDiv.className = 'message';
    messageDiv.style.display = 'block';

    // Make API call to register endpoint
    fetch(`${API_BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, password })
    })
        .then(response => {
            if (!response.ok) {
                return response.json().then(err => {
                    throw new Error(err.message || 'Registration failed');
                });
            }
            return response.json();
        })
        .then(data => {
            messageDiv.textContent = 'Account created successfully! Please login.';
            messageDiv.className = 'message success';

            // Clear form
            document.getElementById('registerForm').reset();

            // Switch to login tab after 2 seconds
            setTimeout(() => {
                showTab('login');
            }, 2000);
        })
        .catch(error => {
            messageDiv.textContent = error.message || 'Registration failed. Username may already exist.';
            messageDiv.className = 'message error';
        });
});

// Check if user is already logged in
window.addEventListener('DOMContentLoaded', function () {
    const token = localStorage.getItem('token');
    if (token) {
        // User is logged in, redirect to dashboard
        window.location.href = 'dashboard.html';
    }
});