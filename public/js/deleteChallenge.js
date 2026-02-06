// code to delete a challenge by sending a DELETE request to the backend API
async function deleteChallenge(challengeId) {
    try {
        const user = JSON.parse(localStorage.getItem('user'));

        if (!user || !user.user_id) {
            throw new Error('User not logged in');
        }

        console.log('Attempting to delete challenge:', challengeId);

        const response = await fetch(`${API_BASE_URL}/challenges/${challengeId}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        console.log('Delete response status:', response.status);

        if (response.status === 404) {
            throw new Error('Challenge not found or already deleted');
        }

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ message: 'Failed to delete challenge' }));
            throw new Error(errorData.message || 'Failed to delete challenge');
        }

        // 204 No Content won't have a body
        if (response.status === 204) {
            console.log('Challenge deleted successfully');
            return { success: true };
        }

        return await response.json();
    } catch (error) {
        console.error('Error deleting challenge:', error);
        throw error;
    }
}