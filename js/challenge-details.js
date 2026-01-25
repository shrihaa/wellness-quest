// Check authentication
if (!checkAuth()) {
    // Will redirect to login
}

let currentChallengeId = null;
let selectedRating = 0;
let editSelectedRating = 0;

// Get challenge ID from URL
window.addEventListener('DOMContentLoaded', function () {
    const urlParams = new URLSearchParams(window.location.search);
    currentChallengeId = urlParams.get('id');

    if (!currentChallengeId) {
        alert('Invalid challenge');
        window.location.href = 'challenges.html';
        return;
    }

    loadChallengeDetails();
    setupStarSelectors();
});

// Setup star rating selectors
function setupStarSelectors() {
    // Main review form star selector
    const stars = document.querySelectorAll('#starSelector span');
    stars.forEach(star => {
        star.addEventListener('click', function () {
            selectedRating = parseInt(this.getAttribute('data-rating'));
            document.getElementById('selectedRating').value = selectedRating;
            updateStars('starSelector', selectedRating);
        });
    });

    // Edit form star selector
    const editStars = document.querySelectorAll('#editStarSelector span');
    editStars.forEach(star => {
        star.addEventListener('click', function () {
            editSelectedRating = parseInt(this.getAttribute('data-rating'));
            document.getElementById('editSelectedRating').value = editSelectedRating;
            updateStars('editStarSelector', editSelectedRating);
        });
    });
}

// Update star display
function updateStars(selectorId, rating) {
    const stars = document.querySelectorAll(`#${selectorId} span`);
    stars.forEach((star, index) => {
        if (index < rating) {
            star.textContent = '★';
            star.classList.add('selected');
        } else {
            star.textContent = '☆';
            star.classList.remove('selected');
        }
    });
}

// Load challenge details and reviews
async function loadChallengeDetails() {
    try {
        // Load challenge info
        const challenges = await getAllChallenges();
        const challenge = challenges.find(c => c.challenge_id == currentChallengeId);

        if (!challenge) {
            throw new Error('Challenge not found');
        }

        displayChallengeDetails(challenge);
        await loadReviews();

    } catch (error) {
        console.error('Error loading challenge:', error);
        document.getElementById('challengeDetails').innerHTML =
            '<p class="message error">Failed to load challenge details.</p>';
    }
}

// Display challenge details
function displayChallengeDetails(challenge) {
    const detailsDiv = document.getElementById('challengeDetails');

    detailsDiv.innerHTML = `
        <h2>${escapeHtml(challenge.description)}</h2>
        <div style="display: flex; gap: 30px; margin-top: 20px; flex-wrap: wrap;">
            <div class="stat-item">
                <div class="stat-value">${challenge.points}</div>
                <div class="stat-label">Points Reward</div>
            </div>
            <div class="stat-item">
                <div class="stat-value">#${challenge.creator_id}</div>
                <div class="stat-label">Creator</div>
            </div>
        </div>
    `;
}

// Load all reviews
async function loadReviews() {
    try {
        const reviews = await getChallengeReviews(currentChallengeId);
        const reviewsList = document.getElementById('reviewsList');
        const reviewCount = document.getElementById('reviewCount');

        reviewCount.textContent = reviews.length;

        if (reviews && reviews.length > 0) {
            reviewsList.innerHTML = '';

            const currentUserId = parseInt(localStorage.getItem('userId'));

            reviews.forEach(review => {
                const reviewElement = createReviewElement(review, currentUserId);
                reviewsList.appendChild(reviewElement);
            });
        } else {
            reviewsList.innerHTML = '<p style="color: #666;">No reviews yet. Be the first to review!</p>';
        }

    } catch (error) {
        console.error('Error loading reviews:', error);
        document.getElementById('reviewsList').innerHTML =
            '<p class="message error">Failed to load reviews.</p>';
    }
}

// Create review element
function createReviewElement(review, currentUserId) {
    const isOwner = review.user_id === currentUserId;

    const reviewDiv = document.createElement('div');
    reviewDiv.className = 'review-item';
    reviewDiv.id = `review-${review.review_id}`;

    const stars = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
    const reviewDate = review.created_at ? new Date(review.created_at).toLocaleDateString() : 'Recently';

    reviewDiv.innerHTML = `
        <div class="review-header">
            <div>
                <strong>User #${review.user_id}</strong>
                ${isOwner ? '<span style="color: #667eea;"> (You)</span>' : ''}
                <div class="review-stars">${stars}</div>
            </div>
            <small style="color: #888;">${reviewDate}</small>
        </div>
        <p class="review-text">${escapeHtml(review.comment)}</p>
        ${isOwner ? `
            <div class="review-actions">
                <button class="btn-secondary btn-small" onclick="openEditModal(${review.review_id}, ${review.rating}, '${escapeHtml(review.comment)}')">
                    Edit
                </button>
                <button class="btn-danger btn-small" onclick="handleDeleteReview(${review.review_id})">
                    Delete
                </button>
            </div>
        ` : ''}
    `;

    return reviewDiv;
}

// Handle review form submission
document.getElementById('reviewForm').addEventListener('submit', async function (e) {
    e.preventDefault();

    const rating = parseInt(document.getElementById('selectedRating').value);
    const comment = document.getElementById('reviewComment').value.trim();
    const messageDiv = document.getElementById('reviewMessage');

    // Validation
    if (rating === 0) {
        messageDiv.textContent = 'Please select a star rating';
        messageDiv.className = 'message error';
        messageDiv.style.display = 'block';
        return;
    }

    if (!comment) {
        messageDiv.textContent = 'Please write a review comment';
        messageDiv.className = 'message error';
        messageDiv.style.display = 'block';
        return;
    }

    try {
        messageDiv.textContent = 'Submitting review...';
        messageDiv.className = 'message';
        messageDiv.style.display = 'block';

        await createReview(currentChallengeId, rating, comment);

        messageDiv.textContent = 'Review submitted successfully!';
        messageDiv.className = 'message success';

        // Reset form
        document.getElementById('reviewForm').reset();
        selectedRating = 0;
        updateStars('starSelector', 0);

        // Reload reviews
        setTimeout(() => {
            loadReviews();
            messageDiv.style.display = 'none';
        }, 1500);

    } catch (error) {
        messageDiv.textContent = error.message || 'Failed to submit review';
        messageDiv.className = 'message error';
    }
});

// Open edit modal
function openEditModal(reviewId, rating, comment) {
    document.getElementById('editModal').classList.add('active');
    document.getElementById('editReviewId').value = reviewId;
    document.getElementById('editReviewComment').value = unescapeHtml(comment);
    editSelectedRating = rating;
    updateStars('editStarSelector', rating);
    document.getElementById('editMessage').style.display = 'none';
}

// Close edit modal
function closeEditModal() {
    document.getElementById('editModal').classList.remove('active');
}

// Handle edit review form submission
document.getElementById('editReviewForm').addEventListener('submit', async function (e) {
    e.preventDefault();

    const reviewId = parseInt(document.getElementById('editReviewId').value);
    const rating = parseInt(document.getElementById('editSelectedRating').value);
    const comment = document.getElementById('editReviewComment').value.trim();
    const messageDiv = document.getElementById('editMessage');

    try {
        messageDiv.textContent = 'Updating review...';
        messageDiv.className = 'message';
        messageDiv.style.display = 'block';

        await updateReview(reviewId, rating, comment);

        messageDiv.textContent = 'Review updated successfully!';
        messageDiv.className = 'message success';

        // Reload reviews and close modal
        setTimeout(() => {
            closeEditModal();
            loadReviews();
        }, 1500);

    } catch (error) {
        messageDiv.textContent = error.message || 'Failed to update review';
        messageDiv.className = 'message error';
    }
});

// Handle delete review
async function handleDeleteReview(reviewId) {
    if (!confirm('Are you sure you want to delete this review?')) {
        return;
    }

    try {
        await deleteReview(reviewId);
        alert('Review deleted successfully');
        loadReviews();

    } catch (error) {
        alert(error.message || 'Failed to delete review');
    }
}

// Open complete challenge form
function openCompleteForm() {
    const details = prompt('How did you complete this challenge? (Optional)');

    if (details === null) {
        return; // User cancelled
    }

    handleCompleteChallenge(details || 'Challenge completed!');
}

// Handle completing challenge
async function handleCompleteChallenge(details) {
    try {
        await completeChallenge(currentChallengeId, details);
        alert('Challenge completed! Points awarded!');

        // Optionally reload or redirect
        window.location.href = 'dashboard.html';

    } catch (error) {
        alert(error.message || 'Failed to complete challenge');
    }
}

// Close modal when clicking outside
window.addEventListener('click', function (event) {
    const editModal = document.getElementById('editModal');
    if (event.target === editModal) {
        closeEditModal();
    }
});

// Utility functions
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function unescapeHtml(text) {
    const div = document.createElement('div');
    div.innerHTML = text;
    return div.textContent;
}