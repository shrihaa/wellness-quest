// Check authentication
if (!checkAuth()) {
    // Will redirect to login
}

// Load challenges when page loads
window.addEventListener('DOMContentLoaded', function () {
    loadAllChallenges();
});

// Load all challenges
async function loadAllChallenges() {
    try {
        const challenges = await getAllChallenges();
        const grid = document.getElementById('challengesGrid');

        if (challenges && challenges.length > 0) {
            grid.innerHTML = '';

            challenges.forEach(challenge => {
                const card = createChallengeCard(challenge);
                grid.appendChild(card);
            });
        } else {
            grid.innerHTML = '<p>No challenges available yet. Be the first to create one!</p>';
        }

    } catch (error) {
        console.error('Error loading challenges:', error);
        document.getElementById('challengesGrid').innerHTML =
            '<p class="message error">Failed to load challenges. Please refresh the page.</p>';
    }
}

// Create a challenge card
function createChallengeCard(challenge) {
    const card = document.createElement('div');
    card.className = 'challenge-card';

    const currentUserId = parseInt(localStorage.getItem('userId'));
    const isOwner = challenge.creator_id === currentUserId;

    card.innerHTML = `
        <div class="challenge-header">
            <h3 style="flex: 1; margin: 0; font-size: 18px;">${escapeHtml(challenge.description)}</h3>
            <span class="points-badge">+${challenge.points} pts</span>
        </div>
        <p style="color: #888; font-size: 14px; margin: 10px 0;">
            ${isOwner ? '✨ Created by you' : `Created by user #${challenge.creator_id}`}
        </p>
        <div class="challenge-actions">
            <button class="btn-primary btn-small" onclick="openCompleteModal(${challenge.challenge_id}, '${escapeHtml(challenge.description)}', ${challenge.points})">
                ✓ Complete
            </button>
            <button class="btn-secondary btn-small" onclick="viewChallengeReviews(${challenge.challenge_id})">
                📝 Reviews
            </button>
        </div>
    `;

    return card;
}

// Open create challenge modal
function openCreateModal() {
    document.getElementById('createModal').classList.add('active');
    document.getElementById('createChallengeForm').reset();
    document.getElementById('createMessage').style.display = 'none';
}

// Close create challenge modal
function closeCreateModal() {
    document.getElementById('createModal').classList.remove('active');
}

// Handle create challenge form submission
document.getElementById('createChallengeForm').addEventListener('submit', async function (e) {
    e.preventDefault();

    const description = document.getElementById('challengeDescription').value.trim();
    const points = parseInt(document.getElementById('challengePoints').value);
    const messageDiv = document.getElementById('createMessage');

    // Validation
    if (!description) {
        messageDiv.textContent = 'Please enter a challenge description';
        messageDiv.className = 'message error';
        messageDiv.style.display = 'block';
        return;
    }

    if (points < 1 || points > 1000) {
        messageDiv.textContent = 'Points must be between 1 and 1000';
        messageDiv.className = 'message error';
        messageDiv.style.display = 'block';
        return;
    }

    try {
        messageDiv.textContent = 'Creating challenge...';
        messageDiv.className = 'message';
        messageDiv.style.display = 'block';

        await createChallenge(description, points);

        messageDiv.textContent = 'Challenge created successfully!';
        messageDiv.className = 'message success';

        // Reload challenges and close modal after delay
        setTimeout(() => {
            closeCreateModal();
            loadAllChallenges();
        }, 1500);

    } catch (error) {
        messageDiv.textContent = error.message || 'Failed to create challenge';
        messageDiv.className = 'message error';
    }
});

// Open complete challenge modal
function openCompleteModal(challengeId, description, points) {
    document.getElementById('completeModal').classList.add('active');
    document.getElementById('completeChallengeId').value = challengeId;
    document.getElementById('completionDetails').value = '';
    document.getElementById('completeMessage').style.display = 'none';

    document.getElementById('completeChallengeInfo').innerHTML = `
        <div style="background: #f8f9fa; padding: 15px; border-radius: 8px;">
            <h3 style="margin: 0 0 10px 0; color: #667eea;">${escapeHtml(description)}</h3>
            <p style="margin: 0; color: #666;">
                <strong>Reward:</strong> +${points} points
            </p>
        </div>
    `;
}

// Close complete challenge modal
function closeCompleteModal() {
    document.getElementById('completeModal').classList.remove('active');
}

// Handle complete challenge form submission
document.getElementById('completeChallengeForm').addEventListener('submit', async function (e) {
    e.preventDefault();

    const challengeId = parseInt(document.getElementById('completeChallengeId').value);
    const details = document.getElementById('completionDetails').value.trim() || 'Challenge completed!';
    const messageDiv = document.getElementById('completeMessage');

    try {
        messageDiv.textContent = 'Completing challenge...';
        messageDiv.className = 'message';
        messageDiv.style.display = 'block';

        const result = await completeChallenge(challengeId, details);

        messageDiv.textContent = '🎉 Challenge completed! Points awarded!';
        messageDiv.className = 'message success';

        // Close modal after delay
        setTimeout(() => {
            closeCompleteModal();
        }, 2000);

    } catch (error) {
        messageDiv.textContent = error.message || 'Failed to complete challenge';
        messageDiv.className = 'message error';
    }
});

// View challenge reviews
function viewChallengeReviews(challengeId) {
    window.location.href = `challenge-details.html?id=${challengeId}`;
}

// Close modals when clicking outside
window.addEventListener('click', function (event) {
    const createModal = document.getElementById('createModal');
    const completeModal = document.getElementById('completeModal');

    if (event.target === createModal) {
        closeCreateModal();
    }

    if (event.target === completeModal) {
        closeCompleteModal();
    }
});

// Utility function to escape HTML
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}