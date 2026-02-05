/**
 * Fetch all challenges with completion status from the database
 * NO localStorage usage for challenge data
 */
async function getAllChallenges() {
    const user = JSON.parse(localStorage.getItem('user'));

    if (!user || !user.user_id) {
        console.error('No user found - cannot fetch challenges');
        throw new Error('User not authenticated');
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

        const allChallenges = await response.json();

        // Fetch user's completed challenges from database
        const completionResponse = await fetch(`${API_BASE_URL}/users/${user.user_id}/completions`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        let completedChallengeIds = [];
        if (completionResponse.ok) {
            const completions = await completionResponse.json();
            completedChallengeIds = completions.map(c => c.challenge_id);
        }

        // Mark challenges as completed based on database data
        const challengesWithStatus = allChallenges.map(challenge => ({
            ...challenge,
            completed: completedChallengeIds.includes(challenge.challenge_id)
        }));

        console.log('Fetched challenges from database:', challengesWithStatus.length);
        return challengesWithStatus;

    } catch (error) {
        console.error('Error fetching challenges:', error);
        throw error;
    }
}