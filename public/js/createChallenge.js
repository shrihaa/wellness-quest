/**
 * createChallenge.js
 * Handles creating new wellness challenges
 */

async function createChallenge(description, points) {
    const user = JSON.parse(localStorage.getItem('user'));

    if (!user || !user.user_id) {
        throw new Error('User not logged in');
    }

    try {
        const response = await fetch(`${API_BASE_URL}/challenges`, {
            method: 'POST',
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
            throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        console.log('Challenge created successfully:', result);
        return result;

    } catch (error) {
        console.error('Error creating challenge:', error);
        throw error;
    }
}


// Handle create challenge form submission
document.getElementById('createForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const description = document.getElementById('challengeDesc').value.trim();
    const points = parseInt(document.getElementById('pointReward').value);

    if (!description || !points) {
        alert('Please fill in all fields!');
        return;
    }

    if (points < 1) {
        alert('Points must be at least 1!');
        return;
    }

    try {
        // Create the challenge
        const newChallenge = await createChallenge(description, points);
        console.log('Challenge created:', newChallenge);

        // Reload all challenges from backend
        const updatedChallenges = await getAllChallenges();
        const user = JSON.parse(localStorage.getItem('user'));

        // Update both lists
        allChallenges = removeDuplicateChallenges(updatedChallenges);
        myChallenges = allChallenges.filter(c => c.creator_id === user.user_id);

        displayChallenges();

        // Reset form
        document.getElementById('challengeDesc').value = '';
        document.getElementById('pointReward').value = '';
        toggleCreateForm();

        // Switch to "My Challenges" tab
        activeTab = 'my';
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-btn')[1].classList.add('active');
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
        document.getElementById('myChallengesTab').classList.add('active');

    } catch (error) {
        console.error('Create challenge error:', error);
        alert(`Failed to create challenge: ${error.message}`);
    }
});

// Toggle create form visibility
function toggleCreateForm() {
    const form = document.querySelector('.create-form');
    const btn = document.querySelector('.toggle-form-btn');

    if (form.style.display === 'none') {
        form.style.display = 'block';
        btn.textContent = '×';
    } else {
        form.style.display = 'none';
        btn.textContent = '+';
    }
}