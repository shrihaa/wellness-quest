const API_BASE_URL = 'http://localhost:3000/api';
let currentUser = null;

// Safely parse user data from localStorage
try {
    const userStr = localStorage.getItem('user');
    if (userStr && userStr !== 'undefined') {
        currentUser = JSON.parse(userStr);
    }
} catch (e) {
    console.error('Failed to parse user from localStorage:', e);
    currentUser = null;
}

// Load user data on page load
window.addEventListener('DOMContentLoaded', () => {
    loadUserProfile();
    loadCompletedChallenges();
    fetchLeaderboard();
    fetchUserRank();
});

// Get top 5 latest completed challenges for a user
async function getCompletedChallenges(userId) {
    try {
        const user = JSON.parse(localStorage.getItem('user'));
        if (!user || !user.user_id) {
            throw new Error('User not logged in');
        }

        console.log('Fetching latest completions for user:', userId);

        const response = await fetch(`${API_BASE_URL}/users/${userId}/completions/latest`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        console.log('Get completions response status:', response.status);

        if (response.status === 404) {
            throw new Error('User not found');
        }

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ message: 'Failed to fetch completed challenges' }));
            throw new Error(errorData.message || 'Failed to fetch completed challenges');
        }

        const data = await response.json();
        console.log('Completed challenges fetched:', data);

        return data;

    } catch (error) {
        console.error('Error fetching completed challenges:', error);
        throw error;
    }
}

async function fetchLeaderboard() {
    try {
        const response = await fetch(`${API_BASE_URL}/users/leaderboard`);
        if (!response.ok) {
            throw new Error('Failed to fetch leaderboard');
        }
        const topUsers = await response.json();
        renderLeaderboard(topUsers);
    } catch (error) {
        console.error('Leaderboard error:', error);
        document.getElementById('leaderboard-list').innerHTML =
            '<p style="color: #ff4444;">Could not load leaderboard</p>';
    }
}

async function fetchUserRank() {
    if (!currentUser || !currentUser.user_id) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/users/${currentUser.user_id}/rank`);
        if (!response.ok) {
            throw new Error('Failed to fetch rank');
        }
        const data = await response.json();
        document.getElementById('user-rank').textContent = `${data.rank}`;
    } catch (error) {
        console.error('Rank error:', error);
        document.getElementById('user-rank').textContent = '-';
    }
}

function renderLeaderboard(users) {
    const leaderboardDiv = document.getElementById('leaderboard-list');

    if (users.length === 0) {
        leaderboardDiv.innerHTML = '<p style="color: #888;">No players yet. Be the first!</p>';
        return;
    }

    const medals = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'];

    leaderboardDiv.innerHTML = users.map((user, index) => {
        const isCurrentUser = currentUser && user.user_id === currentUser.user_id;
        return `
            <div class="leaderboard-entry ${isCurrentUser ? 'current-user' : ''}">
                <span class="rank-medal">${medals[index]}</span>
                <span class="player-name">${user.username}</span>
                <span class="player-points">${user.points} pts</span>
            </div>
        `;
    }).join('');
}

// Load and display completed challenges
async function loadCompletedChallenges() {
    const user = JSON.parse(localStorage.getItem('user'));

    if (!user || !user.user_id) {
        window.location.href = 'index.html';
        return;
    }

    const completionsList = document.getElementById('completionsList');

    try {
        const completions = await getCompletedChallenges(user.user_id);

        if (completions.length === 0) {
            completionsList.innerHTML = '<p class="no-completions">No challenges completed yet. Start your wellness journey today!</p>';
            return;
        }

        // Clear loading text
        completionsList.innerHTML = '';

        // Display each completion
        completions.forEach((completion, index) => {
            const completionItem = document.createElement('div');
            completionItem.className = 'completion-item';

            const completionDate = new Date(completion.completion_date);
            const formattedDate = completionDate.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
            });

            completionItem.innerHTML = `
                        <div class="completion-header">
                            <span class="completion-number">#${index + 1}</span>
                            <span class="completion-date">${formattedDate}</span>
                        </div>
                        <h3 class="completion-title">${completion.description}</h3>
                        <div class="completion-footer">
                            <span class="completion-points">+${completion.points} pts</span>
                            <span class="completion-details">${completion.details}</span>
                        </div>
                    `;

            completionsList.appendChild(completionItem);
        });

    } catch (error) {
        console.error('Failed to load completions:', error);
        completionsList.innerHTML = '<p class="error-text">Failed to load completions. Please try again later.</p>';
    }
}

// Load user profile data
async function loadUserProfile() {
    const user = JSON.parse(localStorage.getItem('user'));

    if (!user) {
        // No user logged in, redirect to login
        window.location.href = 'index.html';
        return;
    }

    // Display username
    document.getElementById('usernameDisplay').textContent = user.username;

    // Fetch and display points from backend
    try {
        const response = await fetch(`${API_BASE_URL}/users/${user.user_id}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (response.ok) {
            const userData = await response.json();
            document.getElementById('pointsDisplay').textContent = userData.points || 0;
        } else {
            console.error('Failed to fetch user points');
            document.getElementById('pointsDisplay').textContent = '0';
        }
    } catch (error) {
        console.error('Error fetching user data:', error);
        document.getElementById('pointsDisplay').textContent = '0';
    }

    // Fetch and display streak data
    try {
        const streakResponse = await fetch(`${API_BASE_URL}/users/${user.user_id}/streak`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (streakResponse.ok) {
            const streakData = await streakResponse.json();
            const currentStreak = streakData.current_streak || 0;
            const longestStreak = streakData.longest_streak || 0;

            document.getElementById('currentStreakDisplay').textContent = `${currentStreak} ${currentStreak === 1 ? 'day' : 'days'}`;
            document.getElementById('longestStreakDisplay').textContent = `${longestStreak} ${longestStreak === 1 ? 'day' : 'days'}`;
        } else {
            console.error('Failed to fetch streak data');
            document.getElementById('currentStreakDisplay').textContent = '0 days';
            document.getElementById('longestStreakDisplay').textContent = '0 days';
        }
    } catch (error) {
        console.error('Error fetching streak data:', error);
        document.getElementById('currentStreakDisplay').textContent = '0 days';
        document.getElementById('longestStreakDisplay').textContent = '0 days';
    }
}

// Logout functionality
document.getElementById('logoutBtn').addEventListener('click', (e) => {
    e.preventDefault();
    popup.confirm('Logout',
        'Are you sure you want to log out?',
        () => {
            console.log('User confirmed logout');
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = 'index.html';
        });

});

document.getElementById('deleteAccountBtn').addEventListener('click', async () => {
    const user = JSON.parse(localStorage.getItem('user'));

    if (!user || !user.user_id) {
        alert('No user logged in');
        return;
    }

    // First confirmation for account deletion
    popup.confirm('Delete Account',
        'Are you sure you want to delete your account?\n\nThis will permanently delete:\n- Your account\n- All your challenges\n- All your progress\n\nThis action CANNOT be undone!',
        () => {
            console.log('User confirmed first warning');

            // Second confirmation
            popup.confirm('Final Warning',
                'Are you ABSOLUTELY sure you want to delete your account?\n\nThis action CANNOT be undone!',
                async () => {
                    console.log('User confirmed account deletion');

                    try {
                        const response = await fetch(`${API_BASE_URL}/users/${user.user_id}`, {
                            method: 'DELETE',
                            headers: {
                                'Content-Type': 'application/json'
                            }
                        });

                        if (response.status === 204) {
                            // Clear localStorage and redirect to login
                            localStorage.removeItem('token');
                            localStorage.removeItem('user');
                            window.location.href = 'index.html';
                        } else if (response.status === 404) {
                            alert('User not found.');
                        } else {
                            alert('Failed to delete account. Please try again.');
                        }
                    } catch (error) {
                        console.error('Error deleting account:', error);
                        alert('Network error. Please check your connection and try again.');
                    }
                });
        });
});