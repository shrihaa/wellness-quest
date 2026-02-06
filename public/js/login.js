// API Base URL
const API_BASE_URL = 'http://localhost:3000/api';

// Login function with fetch API
async function logIn() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    if (!username || !password) {
        popup.error('Unable to Login', 'Please enter both username and password');
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        if (data.success) {
            // alert(data.message); // "login successful"
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            window.location.href = data.redirect; // challenges.html
        } else {
            popup.error(
                'Login Failed',
                data.message
            );
        }

    } catch (error) {
        console.error('Login error:', error);
        alert('Network error: ' + error.message);
    }
}

// Enter key support for login
document.getElementById('password').addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
        logIn();
    }
});

// Redirect to signup page
function redirectToSignup() {
    window.location.href = 'signup.html';
}

// Check if user is already logged in
function checkIfLoggedIn() {
    try {
        const token = localStorage.getItem('token');
        const userStr = localStorage.getItem('user');

        console.log('Checking login status...');
        console.log('Token exists:', !!token);
        console.log('User string:', userStr);

        if (token && userStr && userStr !== 'undefined' && userStr !== 'null') {
            const user = JSON.parse(userStr);
            if (user && user.user_id) {
                console.log('User already logged in, redirecting to characters...');
                window.location.href = 'characters.html';
            }
        }
    } catch (e) {
        console.error('Error checking login status:', e);
        // Clear bad data
        localStorage.clear();
    }
}
// Check login status when page loads
document.addEventListener('DOMContentLoaded', checkIfLoggedIn);