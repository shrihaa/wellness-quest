// API Base URL - Update this to match your backend
const API_BASE_URL = 'http://localhost:3000';

// Helper function to get auth headers
function getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
}

// Check authentication and redirect if needed
function checkAuth() {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'index.html';
        return false;
    }
    return true;
}

// Logout function
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('username');
    window.location.href = 'index.html';
}

// API Functions

// Get current user details
async function getCurrentUser() {
    const userId = localStorage.getItem('userId');
    const response = await fetch(`${API_BASE_URL}/api/users/${userId}`, {
        headers: getAuthHeaders()
    });

    if (!response.ok) {
        throw new Error('Failed to fetch user details');
    }

    return response.json();
}

// Get user's level information
async function getUserLevel() {
    const userId = localStorage.getItem('userId');
    const response = await fetch(`${API_BASE_URL}/api/users/${userId}/level`, {
        headers: getAuthHeaders()
    });

    if (!response.ok) {
        throw new Error('Failed to fetch level information');
    }

    return response.json();
}

// Get user's badges
async function getUserBadges() {
    const userId = localStorage.getItem('userId');
    const response = await fetch(`${API_BASE_URL}/api/users/${userId}/badges`, {
        headers: getAuthHeaders()
    });

    if (!response.ok) {
        throw new Error('Failed to fetch badges');
    }

    return response.json();
}

// Get user's streak
async function getUserStreak() {
    const userId = localStorage.getItem('userId');
    const response = await fetch(`${API_BASE_URL}/api/users/${userId}/streak`, {
        headers: getAuthHeaders()
    });

    if (!response.ok) {
        throw new Error('Failed to fetch streak');
    }

    return response.json();
}

// Get all challenges
async function getAllChallenges() {
    const response = await fetch(`${API_BASE_URL}/api/challenges`, {
        headers: getAuthHeaders()
    });

    if (!response.ok) {
        throw new Error('Failed to fetch challenges');
    }

    return response.json();
}

// Create new challenge
async function createChallenge(description, points) {
    const userId = localStorage.getItem('userId');
    const response = await fetch(`${API_BASE_URL}/api/challenges`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
            description,
            points,
            user_id: userId
        })
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create challenge');
    }

    return response.json();
}

// Complete a challenge
async function completeChallenge(challengeId, details) {
    const userId = localStorage.getItem('userId');
    const response = await fetch(`${API_BASE_URL}/api/challenges/${challengeId}/complete`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
            user_id: userId,
            details: details || 'Challenge completed!'
        })
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to complete challenge');
    }

    return response.json();
}

// Delete challenge
async function deleteChallenge(challengeId) {
    const response = await fetch(`${API_BASE_URL}/api/challenges/${challengeId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
    });

    if (!response.ok) {
        throw new Error('Failed to delete challenge');
    }

    return true;
}

// Get reviews for a challenge
async function getChallengeReviews(challengeId) {
    const response = await fetch(`${API_BASE_URL}/api/challenges/${challengeId}/reviews`, {
        headers: getAuthHeaders()
    });

    if (!response.ok) {
        throw new Error('Failed to fetch reviews');
    }

    return response.json();
}

// Create a review
async function createReview(challengeId, rating, comment) {
    const userId = localStorage.getItem('userId');
    const response = await fetch(`${API_BASE_URL}/api/challenges/${challengeId}/reviews`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
            user_id: userId,
            rating,
            comment
        })
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create review');
    }

    return response.json();
}

// Update a review
async function updateReview(reviewId, rating, comment) {
    const response = await fetch(`${API_BASE_URL}/api/reviews/${reviewId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
            rating,
            comment
        })
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update review');
    }

    return response.json();
}

// Delete a review
async function deleteReview(reviewId) {
    const response = await fetch(`${API_BASE_URL}/api/reviews/${reviewId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
    });

    if (!response.ok) {
        throw new Error('Failed to delete review');
    }

    return true;
}

// Get user's completed challenges
async function getUserCompletions() {
    const userId = localStorage.getItem('userId');
    const response = await fetch(`${API_BASE_URL}/api/users/${userId}/completions`, {
        headers: getAuthHeaders()
    });

    if (!response.ok) {
        throw new Error('Failed to fetch completions');
    }

    return response.json();
}

// Error handling helper
function handleApiError(error, messageElement) {
    console.error('API Error:', error);
    if (messageElement) {
        messageElement.textContent = error.message || 'An error occurred';
        messageElement.className = 'message error';
        messageElement.style.display = 'block';
    }

    // If unauthorized, redirect to login
    if (error.message.includes('unauthorized') || error.message.includes('token')) {
        logout();
    }
}