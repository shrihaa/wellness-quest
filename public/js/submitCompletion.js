async function submitCompletion(event) {
    event.preventDefault();

    const note = document.getElementById('popupNote').value.trim();
    const challenge = challenges.find(c => c.id === currentChallengeId);

    if (challenge) {
        try {
            // Call the backend - this will create the completion and add points
            const result = await completeChallenge(currentChallengeId, note);

            console.log('Challenge completion result:', result);

            // Update local state
            challenge.completed = true;
            challenge.completionNote = note;

            // Save to localStorage
            localStorage.setItem('challenges', JSON.stringify(challenges));

            // Refresh the display
            displayChallenges();
            closePopup();

            // Extract points information from backend response
            const pointsEarned = result.points_earned || challenge.points;
            const totalPoints = result.total_points;

            // Update user object in localStorage with new points
            if (totalPoints !== undefined) {
                const user = JSON.parse(localStorage.getItem('user'));
                if (user) {
                    user.points = totalPoints;
                    localStorage.setItem('user', JSON.stringify(user));
                    console.log('Updated user points in localStorage:', totalPoints);
                }
            }

            // Show success message with points earned
            alert(`🎉 Challenge completed!\n\nYou earned ${pointsEarned} points!\nTotal points: ${totalPoints || 'updating...'}`);

            // Force refresh of points display if the element exists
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