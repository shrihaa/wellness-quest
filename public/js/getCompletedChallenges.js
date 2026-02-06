// code to fetch completed challenges for a user from the backend API
async function getCompletedChallenges(userId) {
    try {
        const user = JSON.parse(localStorage.getItem('user'));
        if (!user || !user.user_id) {
            throw new Error('User not logged in');
        }

        console.log('Fetching latest completions for user:', userId);

        const response = await fetch(`${API_BASE_URL}/users/${userId}/completions/latest`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        console.log('Get completions response status:', response.status);

        if (response.status === 404) {
            throw new Error('User not found');
        }

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ message: 'Failed to fetch completed challenges' }));
            throw new Error(errorData.message || 'Failed to fetch completed challenges');
        }

        const data = await response.json();
        console.log('Completed challenges fetched:', data);

        return data;

    } catch (error) {
        console.error('Error fetching completed challenges:', error);
        throw error;
    }
}