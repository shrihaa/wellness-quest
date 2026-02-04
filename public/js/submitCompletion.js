async function submitCompletion(event) {
    event.preventDefault();

    const note = document.getElementById('popupNote').value.trim();
    const challenge = challenges.find(c => c.id === currentChallengeId);

    if (challenge) {
        try {
            // Call the backend
            const result = await completeChallenge(currentChallengeId, note);

            // Update local state
            challenge.completed = true;
            challenge.completionNote = note;

            displayChallenges();
            closePopup();

            // Show success message with points from backend
            alert(`Challenge completed! You earned ${result.points || challenge.points} points!`);
        } catch (error) {
            alert('Failed to complete challenge. Please try again.');
            console.error(error);
        }
    }
}