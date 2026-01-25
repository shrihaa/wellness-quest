// Check authentication on page load
if (!checkAuth()) {
    // Redirected to login
}

// Load dashboard data when page loads
window.addEventListener('DOMContentLoaded', function () {
    loadDashboardData();
});

async function loadDashboardData() {
    try {
        // Load user information
        await loadUserInfo();

        // Load gamification data
        await loadLevelInfo();
        await loadStreakInfo();
        await loadBadges();

        // Load recent challenges
        await loadRecentChallenges();

    } catch (error) {
        console.error('Error loading dashboard:', error);
        alert('Failed to load dashboard data. Please try refreshing the page.');
    }
}

// Load user information
async function loadUserInfo() {
    try {
        const user = await getCurrentUser();

        document.getElementById('welcomeMessage').textContent = `Welcome back, ${user.username}!`;
        document.getElementById('userUsername').textContent = `@${user.username}`;
        document.getElementById('userPoints').textContent = user.points || 0;

        // Load completion count
        const completions = await getUserCompletions();
        document.getElementById('completedChallenges').textContent = completions.length || 0;

    } catch (error) {
        console.error('Error loading user info:', error);
    }
}

// Load level information
async function loadLevelInfo() {
    try {
        const levelData = await getUserLevel();

        if (levelData && levelData.current_level) {
            document.getElementById('currentLevel').textContent = levelData.current_level.level_name;

            // Calculate progress to next level
            const currentPoints = levelData.user_points || 0;
            const currentMin = levelData.current_level.min_points || 0;
            const nextMax = levelData.next_level ? levelData.next_level.max_points : currentMin + 100;

            const progressRange = nextMax - currentMin;
            const progressMade = currentPoints - currentMin;
            const progressPercent = (progressMade / progressRange) * 100;

            document.getElementById('levelProgress').style.width = `${Math.min(progressPercent, 100)}%`;

            if (levelData.next_level) {
                const pointsNeeded = nextMax - currentPoints;
                document.getElementById('levelInfo').textContent =
                    `${currentPoints} / ${nextMax} points to ${levelData.next_level.level_name}`;
            } else {
                document.getElementById('levelInfo').textContent = 'Max level reached!';
            }
        } else {
            document.getElementById('currentLevel').textContent = 'Beginner';
            document.getElementById('levelInfo').textContent = 'Start completing challenges!';
        }

    } catch (error) {
        console.error('Error loading level info:', error);
        document.getElementById('currentLevel').textContent = 'Beginner';
        document.getElementById('levelInfo').textContent = 'Complete challenges to level up!';
    }
}

// Load streak information
async function loadStreakInfo() {
    try {
        const streakData = await getUserStreak();

        if (streakData) {
            document.getElementById('currentStreak').textContent = streakData.current_streak || 0;
            document.getElementById('longestStreak').textContent = streakData.longest_streak || 0;
        }

    } catch (error) {
        console.error('Error loading streak info:', error);
        document.getElementById('currentStreak').textContent = '0';
        document.getElementById('longestStreak').textContent = '0';
    }
}

// Load badges
async function loadBadges() {
    try {
        const badges = await getUserBadges();
        const badgeList = document.getElementById('badgeList');

        if (badges && badges.length > 0) {
            badgeList.innerHTML = '';
            badges.forEach(badge => {
                const badgeElement = document.createElement('div');
                badgeElement.className = 'badge-item';
                badgeElement.textContent = `${badge.badge_name}`;
                badgeElement.title = badge.description;
                badgeList.appendChild(badgeElement);
            });
        } else {
            badgeList.innerHTML = '<p style="color: #666;">Complete challenges to earn badges!</p>';
        }

    } catch (error) {
        console.error('Error loading badges:', error);
    }
}

// Load recent challenges
async function loadRecentChallenges() {
    try {
        const challenges = await getAllChallenges();
        const challengesGrid = document.getElementById('recentChallenges');

        if (challenges && challenges.length > 0) {
            challengesGrid.innerHTML = '';

            // Show only first 6 challenges
            const recentChallenges = challenges.slice(0, 6);

            recentChallenges.forEach(challenge => {
                const challengeCard = createChallengeCard(challenge);
                challengesGrid.appendChild(challengeCard);
            });
        } else {
            challengesGrid.innerHTML = '<p>No challenges available yet. Create your first challenge!</p>';
        }

    } catch (error) {
        console.error('Error loading challenges:', error);
        document.getElementById('recentChallenges').innerHTML =
            '<p>Failed to load challenges. Please try again later.</p>';
    }
}

// Create a challenge card element
function createChallengeCard(challenge) {
    const card = document.createElement('div');
    card.className = 'challenge-card';

    card.innerHTML = `
        <div class="challenge-header">
            <h3 style="flex: 1; margin: 0;">${escapeHtml(challenge.description)}</h3>
            <span class="points-badge">+${challenge.points} pts</span>
        </div>
        <p class="challenge-description" style="color: #888; font-size: 14px;">
            Created by user #${challenge.creator_id}
        </p>
        <div class="challenge-actions">
            <button class="btn-primary btn-small" onclick="handleCompleteChallenge(${challenge.challenge_id})">
                Complete Challenge
            </button>
            <button class="btn-secondary btn-small" onclick="viewChallengeDetails(${challenge.challenge_id})">
                View Details
            </button>
        </div>
    `;

    return card;
}

// Handle completing a challenge
async function handleCompleteChallenge(challengeId) {
    const details = prompt('How did you complete this challenge? (Optional)');

    if (details === null) {
        return; // User cancelled
    }

    try {
        await completeChallenge(challengeId, details || 'Challenge completed!');
        alert('Challenge completed! Points awarded!');

        // Reload dashboard to show updated stats
        loadDashboardData();

    } catch (error) {
        alert(error.message || 'Failed to complete challenge');
    }
}

// View challenge details (placeholder - implement in challenges.html)
function viewChallengeDetails(challengeId) {
    window.location.href = `challenge-details.html?id=${challengeId}`;
}

// Utility function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}