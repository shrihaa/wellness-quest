// Ensure consistent Base URL
const API_BASE_URL = window.API_BASE_URL || 'http://localhost:3000/api';

/**
 * Fetch all characters and their status for a specific user
 * Used to populate both 'My Collection' and 'Character Library'
 */
async function fetchUserCharacters(userId) {
    try {
        const response = await fetch(`${API_BASE_URL}/characters/user/${userId}`);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const characters = await response.json();
        console.log("Characters data loaded:", characters);
        return characters;
    } catch (error) {
        console.error('Error fetching user characters:', error);
        return [];
    }
}

/**
 * Unlock a new character (POST)
 * Deducts points from User and adds entry to UserCharacter
 */
async function unlockCharacter(characterId) {
    const user = JSON.parse(localStorage.getItem('user'));

    if (!user || !user.user_id) {
        alert("Session expired. Please log in again.");
        return null;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/characters/unlock`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                user_id: parseInt(user.user_id),
                character_id: parseInt(characterId)
            })
        });

        const data = await response.json();

        if (response.ok) {
            // Success! The controller returns { message: "..." }
            return data;
        } else {
            // This captures "Insufficient points" or "Already owned" messages
            alert(data.message || "Failed to unlock character");
            return null;
        }
    } catch (error) {
        console.error("Error unlocking character:", error);
        alert("Network error. Please check if the server is running.");
        return null;
    }
}

/**
 * Upgrade a character level (PUT)
 * Deducts 50 points and increments level in UserCharacter
 */
async function upgradeCharacterAPI(userId, characterId) {
    try {
        const response = await fetch(`${API_BASE_URL}/characters/upgrade`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                user_id: parseInt(userId),
                character_id: parseInt(characterId)
            })
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.message || "Upgrade failed");
            return null;
        }

        return result;
    } catch (error) {
        console.error('Error upgrading character:', error);
        alert("Network error during upgrade.");
        throw error;
    }
}

/**
 * Initialize default characters 
 */
async function initializeUserCharacters(userId) {
    try {
        const response = await fetch(`${API_BASE_URL}/characters/user/${userId}/initialize`, {
            method: 'POST'
        });

        if (!response.ok) {
            throw new Error(`Initialization failed: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('Error initializing characters:', error);
        throw error;
    }
}