const API_BASE_URL = 'http://localhost:3000/api';

let allChallenges = [];
let myChallenges = [];
let currentChallengeId = null;
let currentPopup = null;
let activeTab = 'all';

// Load challenges on page load 
window.addEventListener('DOMContentLoaded', async () => {
    try {
        console.log('Fetching challenges from:', API_BASE_URL);
        const fetchedChallenges = await getAllChallenges();
        console.log('Raw challenges from backend:', fetchedChallenges);

        // Get current user (only for user_id, not for data storage)
        const user = JSON.parse(localStorage.getItem('user'));
        const currentUserId = user ? user.user_id : null;

        // Remove duplicates
        const uniqueChallenges = removeDuplicateChallenges(fetchedChallenges);

        // Separate challenges
        allChallenges = uniqueChallenges;
        myChallenges = uniqueChallenges.filter(c => c.creator_id === currentUserId);

        console.log('All challenges:', allChallenges.length);
        console.log('My challenges:', myChallenges.length);

        displayChallenges();
    } catch (error) {
        console.error('Failed to load challenges:', error);
        document.getElementById('allChallengesList').innerHTML =
            '<p class="loading-text">Failed to load challenges. Please refresh.</p>';
    }
});

// Helper function to remove duplicate challenges
function removeDuplicateChallenges(challengeArray) {
    const uniqueMap = new Map();
    challengeArray.forEach(challenge => {
        const id = challenge.challenge_id || challenge.id;
        if (!uniqueMap.has(id)) {
            uniqueMap.set(id, challenge);
        }
    });
    return Array.from(uniqueMap.values());
}

// Switch between tabs
function switchTab(tabName, event) {
    activeTab = tabName;

    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

    if (tabName === 'all') {
        document.getElementById('allChallengesTab').classList.add('active');
    } else {
        document.getElementById('myChallengesTab').classList.add('active');
    }

    displayChallenges();
}

// Display challenges in the appropriate list
function displayChallenges() {
    const allChallengesList = document.getElementById('allChallengesList');
    const myChallengesList = document.getElementById('myChallengesList');

    // Get current user (only for checking ownership)
    const user = JSON.parse(localStorage.getItem('user'));
    const currentUserId = user ? user.user_id : null;

    // Display all challenges
    if (allChallenges.length === 0) {
        allChallengesList.innerHTML = '<p class="loading-text">No challenges available yet.</p>';
    } else {
        allChallengesList.innerHTML = allChallenges.map(challenge =>
            createChallengeCard(challenge, currentUserId)).join('');
    }

    // Display my challenges
    if (myChallenges.length === 0) {
        myChallengesList.innerHTML = '<p class="loading-text">You haven\'t created any challenges yet.</p>';
    } else {
        myChallengesList.innerHTML = myChallenges.map(challenge =>
            createChallengeCard(challenge, currentUserId)).join('');
    }
}

// Create a challenge card HTML
function createChallengeCard(challenge, currentUserId) {
    const isOwner = challenge.creator_id === currentUserId;

    return `
                <div class="challenge-card ${challenge.completed ? 'completed' : ''}">
                    <div class="challenge-info">
                        <h3 class="challenge-title">${challenge.description}</h3>
                        <div class="challenge-points-row">
                            <p class="challenge-points">+${challenge.points} points</p>
                            ${isOwner ?
            `<div class="challenge-actions">
                            <button class="edit-btn" onclick="handleEditChallenge(${challenge.challenge_id}, event)" title="Edit challenge">✏️</button>

                    <button class="delete-btn" onclick="deleteButtonClicked(${challenge.challenge_id}, event)" title="Delete challenge">🗑️</button>
                    </div>`
            : ''
        }
                        </div>
                    </div>
                    ${!challenge.completed ?
            `<button class="complete-btn" onclick="openPopup(${challenge.challenge_id})">Complete</button>` :
            `<span class="completed-badge">✓ Completed</span>`
        }
                </div>
            `;
}


// Open completion popup
function openPopup(challengeId) {
    currentChallengeId = challengeId;
    const overlay = document.getElementById('popupOverlay');

    if (!currentPopup) {
        currentPopup = document.createElement('div');
        currentPopup.className = 'popup';
        currentPopup.innerHTML = `
                    <h2>Complete Challenge</h2>
                    <form onsubmit="submitCompletion(event)">
                        <label for="popupNote">Add a note (optional):</label>
                        <textarea id="popupNote" placeholder="How did you complete this challenge?"></textarea>
                        <div class="popup-buttons">
                            <button type="submit" class="submit-btn">Submit</button>
                            <button type="button" onclick="closePopup()" class="cancel-btn">Cancel</button>
                        </div>
                    </form>
                `;
        document.body.appendChild(currentPopup);
    }

    overlay.classList.add('active');
    currentPopup.classList.add('active');
}

// Close popup
function closePopup() {
    const overlay = document.getElementById('popupOverlay');
    overlay.classList.remove('active');
    if (currentPopup) {
        currentPopup.classList.remove('active');
    }
    currentChallengeId = null;
}



// Global variable to track current edit challenge
let currentEditChallengeId = null;
let currentEditPopup = null;

// Handle edit challenge
function handleEditChallenge(challengeId, event) {
    event.stopPropagation();

    // Find the challenge
    const challenge = allChallenges.find(c => c.challenge_id === challengeId);
    if (!challenge) {
        alert('Challenge not found');
        return;
    }

    openEditPopup(challenge);
}

// Open edit popup
function openEditPopup(challenge) {
    currentEditChallengeId = challenge.challenge_id;
    const overlay = document.getElementById('editPopupOverlay');

    if (!currentEditPopup) {
        currentEditPopup = document.createElement('div');
        currentEditPopup.className = 'popup';
        currentEditPopup.innerHTML = `
            <h2>Edit Challenge</h2>
            <form onsubmit="submitEdit(event)">
                <label for="editChallengeDesc">Challenge Description</label>
                <textarea id="editChallengeDesc" placeholder="e.g., Take a 30-minute walk in nature" rows="4" required></textarea>
                
                <label for="editPointReward">Point Reward</label>
                <input type="number" id="editPointReward" class="edit-input" placeholder="40" min="1" required>
                <p class="suggestion-text">Suggested: 10-20 points for easy, 30-50 for medium, 60+ for hard</p>
                
                <div class="popup-buttons">
                    <button type="submit" class="submit-btn">Update</button>
                    <button type="button" onclick="closeEditPopup()" class="cancel-btn">Cancel</button>
                </div>
            </form>
        `;
        document.body.appendChild(currentEditPopup);
    }

    // Populate form with current values
    document.getElementById('editChallengeDesc').value = challenge.description;
    document.getElementById('editPointReward').value = challenge.points;

    overlay.classList.add('active');
    currentEditPopup.classList.add('active');
}

// Close edit popup
function closeEditPopup() {
    const overlay = document.getElementById('editPopupOverlay');
    overlay.classList.remove('active');
    if (currentEditPopup) {
        currentEditPopup.classList.remove('active');
    }
    currentEditChallengeId = null;
}

// Submit edit
async function submitEdit(event) {
    event.preventDefault();

    const description = document.getElementById('editChallengeDesc').value.trim();
    const points = parseInt(document.getElementById('editPointReward').value);

    if (!description || !points) {
        alert('Please fill in all fields!');
        return;
    }

    if (points < 1) {
        alert('Points must be at least 1!');
        return;
    }

    try {
        const user = JSON.parse(localStorage.getItem('user'));

        const response = await fetch(`${API_BASE_URL}/challenges/${currentEditChallengeId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                user_id: user.user_id,
                description: description,
                points: points
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to update challenge');
        }

        const updatedChallenge = await response.json();
        console.log('Challenge updated:', updatedChallenge);

        // Reload all challenges from backend
        const updatedChallenges = await getAllChallenges();

        // Update both lists
        allChallenges = removeDuplicateChallenges(updatedChallenges);
        myChallenges = allChallenges.filter(c => c.creator_id === user.user_id);

        displayChallenges();
        closeEditPopup();

        popup.success('Success!', 'Challenge updated successfully! ✨');

    } catch (error) {
        console.error('Update challenge error:', error);
        alert(`Failed to update challenge: ${error.message}`);
    }
}

// Close edit popup on Escape key
document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
        const editOverlay = document.getElementById('editPopupOverlay');
        if (editOverlay && editOverlay.classList.contains('active')) {
            closeEditPopup();
        }
    }
});
