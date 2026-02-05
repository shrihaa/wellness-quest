/**
 * Submit challenge completion - NO localStorage caching
 * All data comes from database
 */
async function submitCompletion(event) {
    event.preventDefault();

    const note = document.getElementById('popupNote').value.trim();
    const challenge = allChallenges.find(c => c.challenge_id === currentChallengeId);

    if (challenge) {
        try {
            // Call the backend - this will create the completion and add points
            const result = await completeChallenge(currentChallengeId, note);

            console.log('Challenge completion result:', result);

            // Extract points information from backend response
            const pointsEarned = result.points_earned || challenge.points;
            const totalPoints = result.total_points;

            // Close popup
            closePopup();

            // Show success message
            alert(`🎉 Challenge completed!\n\nYou earned ${pointsEarned} points!\nTotal points: ${totalPoints || 'updating...'}`);

            // Reload all challenges from database to get fresh data
            const updatedChallenges = await getAllChallenges();
            const user = JSON.parse(localStorage.getItem('user'));

            // Update both lists with fresh database data
            allChallenges = removeDuplicateChallenges(updatedChallenges);
            myChallenges = allChallenges.filter(c => c.creator_id === user.user_id);

            // Refresh display
            displayChallenges();

            // Update points display on page if element exists
            const pointsDisplay = document.getElementById('user-points');
            if (pointsDisplay && totalPoints !== undefined) {
                pointsDisplay.textContent = totalPoints;
            }

        } catch (error) {
            console.error('Failed to complete challenge:', error);
            alert('Failed to complete challenge. Please try again.');
        }
    }
}