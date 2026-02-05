/**
 * getAllChallenges.js
 * Fetches all wellness challenges from the backend
 */

async function getAllChallenges() {
    const user = JSON.parse(localStorage.getItem('user'));

    if (!user || !user.user_id) {
        throw new Error('User not logged in');
    }

    try {
        const response = await fetch(`${API_BASE_URL}/challenges`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const challenges = await response.json();
        console.log('Fetched challenges:', challenges);

        return challenges;

    } catch (error) {
        console.error('Error fetching challenges:', error);
        throw error;
    }
}