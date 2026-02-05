// fetchUserPoints.js - Fetch and update user points from backend

const API_BASE_URL = 'http://localhost:3000/api';

/**
 * Fetch user points from the backend and update localStorage
 * @returns {Promise<number|null>} The user's current points or null if error
 */
async function fetchUserPoints() {
    const user = JSON.parse(localStorage.getItem('user'));

    if (!user || !user.user_id) {
        console.error('No user found in localStorage');
        return null;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/users/${user.user_id}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const userData = await response.json();

        // Update localStorage with fresh user data from backend
        const updatedUser = {
            user_id: userData.user_id,
            username: userData.username,
            points: userData.points
        };

        localStorage.setItem('user', JSON.stringify(updatedUser));

        console.log('User points fetched from backend:', userData.points);
        return userData.points;

    } catch (error) {
        console.error('Error fetching user points:', error);
        return null;
    }
}

/**
 * Update all points displays on the current page
 * Looks for elements with ids: 'pointsDisplay' and 'user-points'
 */
async function updatePointsDisplay() {
    const points = await fetchUserPoints();

    if (points !== null) {
        // Update profile page points display
        const pointsDisplay = document.getElementById('pointsDisplay');
        if (pointsDisplay) {
            pointsDisplay.textContent = points;
        }

        // Update characters page points display
        const userPoints = document.getElementById('user-points');
        if (userPoints) {
            userPoints.textContent = points;
        }

        return points;
    }

    return null;
}

/**
 * Refresh user data completely from backend
 * Useful after completing challenges or other point-earning activities
 */
async function refreshUserData() {
    const user = JSON.parse(localStorage.getItem('user'));

    if (!user || !user.user_id) {
        return null;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/users/${user.user_id}`);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const userData = await response.json();

        // Update localStorage completely
        const updatedUser = {
            user_id: userData.user_id,
            username: userData.username,
            points: userData.points
        };

        localStorage.setItem('user', JSON.stringify(updatedUser));

        return updatedUser;
    } catch (error) {
        console.error('Error refreshing user data:', error);
        return null;
    }
}