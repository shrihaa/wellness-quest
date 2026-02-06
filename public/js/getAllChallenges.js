// code to fetch all challenges from the backend API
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

        console.log('Fetched challenges from database:', allChallenges.length);
        return allChallenges;

    } catch (error) {
        console.error('Error fetching challenges:', error);
        throw error;
    }
}