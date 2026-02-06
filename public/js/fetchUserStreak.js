// code to fetch and display user streak information

// Fetch user streak data
async function fetchUserStreak(userId) {
    try {
        const response = await fetch(`http://localhost:3000/api/users/${userId}/streak`);

        if (!response.ok) {
            throw new Error('Failed to fetch streak data');
        }

        const streakData = await response.json();
        return streakData;
    } catch (error) {
        console.error('Error fetching streak:', error);
        return {
            current_streak: 0,
            longest_streak: 0,
            last_completed_date: null
        };
    }
}

// Update streak display on profile page
async function updateStreakDisplay() {
    const user = JSON.parse(localStorage.getItem('user'));

    if (!user || !user.user_id) {
        console.error('No user found in localStorage');
        return;
    }

    const streakData = await fetchUserStreak(user.user_id);

    // Update current streak display if it exists
    const currentStreakElement = document.getElementById('currentStreakDisplay');
    if (currentStreakElement) {
        currentStreakElement.textContent = streakData.current_streak || 0;
    }

    // Update longest streak display
    const longestStreakElement = document.querySelector('.streak-days');
    if (longestStreakElement) {
        longestStreakElement.textContent = `${String(streakData.longest_streak || 0).padStart(3, '0')} days!`;
    }

    return streakData;
}

// Update streak display on characters page (dashboard)
async function updateDashboardStreak() {
    const user = JSON.parse(localStorage.getItem('user'));

    if (!user || !user.user_id) {
        return;
    }

    const streakData = await fetchUserStreak(user.user_id);

    // Check if streak banner exists
    let streakBanner = document.getElementById('streak-banner');

    // If it doesn't exist, create it
    if (!streakBanner) {
        const pointsBanner = document.querySelector('.points-banner');
        if (pointsBanner) {
            streakBanner = document.createElement('div');
            streakBanner.id = 'streak-banner';
            streakBanner.className = 'streak-banner';
            streakBanner.innerHTML = `
                <p>🔥 CURRENT STREAK: <span id="current-streak-display">0</span> DAYS</p>
            `;
            pointsBanner.parentNode.insertBefore(streakBanner, pointsBanner.nextSibling);
        }
    }

    // Update the streak display
    const streakDisplay = document.getElementById('current-streak-display');
    if (streakDisplay) {
        streakDisplay.textContent = streakData.current_streak || 0;
    }

    return streakData;
}