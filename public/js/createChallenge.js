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