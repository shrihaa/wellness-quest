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


function deleteButtonClicked(challengeId, event) {
    event.stopPropagation();
    popup.confirm('Delete Challenge',
        'Are you sure you want to delete this challenge?',
        () => {
            console.log('User confirmed deletion');
            handleDeleteChallenge(challengeId, event);
        });
}

// Handle delete challenge
async function handleDeleteChallenge(challengeId, event) {
    event.stopPropagation();

    try {
        console.log('Deleting challenge with ID:', challengeId);

        // Call delete API
        await deleteChallenge(challengeId);

        // Reload from database to get fresh data
        const updatedChallenges = await getAllChallenges();
        const user = JSON.parse(localStorage.getItem('user'));

        console.log('Challenge removed from frontend');
        popup.show({
            type: 'success',
            title: 'Challenge Deleted',
            description: 'The challenge has been successfully deleted.',
            animation: 'deleted',
            buttons: [{
                text: 'OK', style: 'primary', onClick: () => {

                    allChallenges = removeDuplicateChallenges(updatedChallenges);
                    myChallenges = allChallenges.filter(c => c.creator_id === user.user_id);

                    // Update display
                    displayChallenges();
                }
            }]
        }
        );

    } catch (error) {
        console.error('Failed to delete challenge:', error);

        if (error.message === 'Challenge not found or already deleted') {
            alert('This challenge has already been deleted.');
            // Reload from database anyway
            const updatedChallenges = await getAllChallenges();
            const user = JSON.parse(localStorage.getItem('user'));
            allChallenges = removeDuplicateChallenges(updatedChallenges);
            myChallenges = allChallenges.filter(c => c.creator_id === user.user_id);
            displayChallenges();
        } else {
            alert('Failed to delete challenge. Please refresh the page.');
        }
    }
}