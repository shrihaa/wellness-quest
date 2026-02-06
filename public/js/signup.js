const API_BASE_URL = 'http://localhost:3000/api';

// Real-time validation
const usernameInput = document.getElementById('signupUsername');
const passwordInput = document.getElementById('signupPassword');
const confirmInput = document.getElementById('confirmPassword');

usernameInput.addEventListener('input', validateUsername);
passwordInput.addEventListener('input', validatePassword);
confirmInput.addEventListener('input', validatePasswordMatch);

function validateUsername() {
    const username = usernameInput.value;
    const lengthReq = document.getElementById('usernameLength');

    if (username.length >= 5) {
        lengthReq.classList.add('met');
    } else {
        lengthReq.classList.remove('met');
    }
}

function validatePassword() {
    const password = passwordInput.value;

    // Check length
    const lengthReq = document.getElementById('passwordLength');
    lengthReq.classList.toggle('met', password.length >= 8);

    // Check for number
    const numberReq = document.getElementById('passwordNumber');
    numberReq.classList.toggle('met', /\d/.test(password));

    // Check for uppercase
    const uppercaseReq = document.getElementById('passwordUppercase');
    uppercaseReq.classList.toggle('met', /[A-Z]/.test(password));

    // Check for lowercase
    const lowercaseReq = document.getElementById('passwordLowercase');
    lowercaseReq.classList.toggle('met', /[a-z]/.test(password));

    // Check for special character
    const specialReq = document.getElementById('passwordSpecial');
    specialReq.classList.toggle('met', /[!@#$%^&*]/.test(password));

    // Also validate password match when password changes
    validatePasswordMatch();
}

function validatePasswordMatch() {
    const password = passwordInput.value;
    const confirm = confirmInput.value;
    const matchReq = document.getElementById('passwordMatch');

    if (confirm.length > 0) {
        matchReq.classList.toggle('met', password === confirm);
    } else {
        matchReq.classList.remove('met');
    }
}

async function signUp() {
    const username = document.getElementById('signupUsername').value;
    const password = document.getElementById('signupPassword').value;
    const confirm = document.getElementById('confirmPassword').value;

    if (password !== confirm) {
        popup.error('Incorrect data', 'Passwords do not match');
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        if (response.ok) {
            // Redirect to onboarding with popup
            popup.show({
                type: 'success',
                title: 'Account Created!',
                description: 'Hooray! Your account has been created successfully.',
                animation: 'welcome',
                buttons: [{
                    text: 'Proceed', style: 'primary', onClick: () => {
                        window.location.href = 'onboarding.html';
                    }
                }]
            });
        } else {
            const errorMessage = data.errors ? data.errors.join('\n') : data.message;
            popup.error(
                'Signup Failed',
                errorMessage
            );
        }
    } catch (err) {
        alert('Server connection failed. Is your backend running?');
    }
}