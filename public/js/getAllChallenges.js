// js/getAllChallenges.js

async function getAllChallenges() {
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
        return challenges;
    } catch (error) {
        console.error('Error fetching challenges:', error);
        throw error;
    }
}