// js/completeChallenge.js

async function completeChallenge(challengeId, completionNote = '') {
    try {
        // Get the logged-in user from localStorage
        const user = JSON.parse(localStorage.getItem('user'));

        console.log('=== DEBUG: Complete Challenge ===');
        console.log('Challenge ID:', challengeId);
        console.log('Completion Note:', completionNote);
        console.log('User from localStorage:', user);

        if (!user || !user.user_id) {
            console.error('No user found in localStorage!');
            throw new Error('User not logged in');
        }

        const requestBody = {
            user_id: user.user_id,
            details: completionNote || ''  // Backend expects 'details'
        };

        console.log('Request URL:', `${API_BASE_URL}/challenges/${challengeId}/complete`);
        console.log('Request Body:', requestBody);

        // FIXED: Use /challenges instead of /userCompletion
        const response = await fetch(`${API_BASE_URL}/challenges/${challengeId}/complete`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestBody)
        });

        console.log('Response Status:', response.status);
        console.log('Response OK:', response.ok);

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Server error response:', errorText);
            throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
        }

        const data = await response.json();
        console.log('Success! Response data:', data);
        return data;
    } catch (error) {
        console.error('=== ERROR in completeChallenge ===');
        console.error('Error message:', error.message);
        console.error('Error stack:', error.stack);
        throw error;
    }
}