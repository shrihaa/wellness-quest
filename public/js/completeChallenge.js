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

// Submit completion
async function submitCompletion(event) {
    event.preventDefault();

    const note = document.getElementById('popupNote').value.trim();
    const challenge = allChallenges.find(c => c.challenge_id === currentChallengeId);
    console.log(note);
    console.log(challenge);

    if (challenge) {
        try {
            const result = await completeChallenge(currentChallengeId, note);
            console.log('Challenge completion result:', result);

            const pointsEarned = result.points_earned || challenge.points;
            const totalPoints = result.total_points;

            closePopup();

            popup.show({
                type: 'success',
                title: 'Challenge Completed!',
                description: `Hooray! You earned ${pointsEarned} points!`,
                animation: 'confetti'
            }
            );

            // Reload ALL data from database
            const updatedChallenges = await getAllChallenges();
            const user = JSON.parse(localStorage.getItem('user'));

            allChallenges = removeDuplicateChallenges(updatedChallenges);
            myChallenges = allChallenges.filter(c => c.creator_id === user.user_id);
            displayChallenges();
        } catch (error) {
            alert('Failed to complete challenge. Please try again.');
            console.error(error);
        }
    }
}
