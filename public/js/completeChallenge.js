/**
 * code to mark a challenge as complete by sending data to the backend API
 */
async function completeChallenge(challengeId, note = '') {
    const user = JSON.parse(localStorage.getItem('user'));
    console.log('User from localStorage:', user);

    if (!user || !user.user_id) {
        console.error('No user found in localStorage!');
        throw new Error('User not authenticated');
    }

    const completionData = {
        user_id: user.user_id,
        details: note || 'Completed'
    };

    try {
        console.log('Submitting completion to backend:', completionData);

        const response = await fetch(`${API_BASE_URL}/challenges/${challengeId}/complete`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(completionData)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to complete challenge');
        }

        const result = await response.json();
        console.log('Challenge completed successfully:', result);

        // Return the result which includes points_earned and total_points
        return result;

    } catch (error) {
        console.error('Error completing challenge:', error);
        throw error;
    }
}