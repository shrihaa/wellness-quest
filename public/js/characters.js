const BASE_URL = window.API_BASE_URL || 'http://localhost:3000/api';

let allCharactersData = [];
let userPoints = 0;
let currentUser = null;
let currentModalChar = null;
let currentPreviewLevel = 1;

// Image error handler - defined early for inline onerror handlers
function handleImageError(img) {
    console.warn('Image failed to load:', img.src);
    img.src = './imgs/placeholder.png';
}
// Parse user data from localStorage
try {
    const userStr = localStorage.getItem('user');
    if (userStr && userStr !== 'undefined') {
        currentUser = JSON.parse(userStr);
    }
} catch (e) {
    console.error('Failed to parse user from localStorage:', e);
    currentUser = null;
}

async function init() {
    // Check if user exists
    if (!currentUser || !currentUser.user_id) {
        console.error("Auth Error: No user data found in localStorage.");
        console.log("Current localStorage user:", localStorage.getItem('user'));
        console.log("Current localStorage token:", localStorage.getItem('token'));

        // Prevent infinite redirect loop
        if (window.location.pathname.includes('characters.html')) {
            // We're already on characters page with no auth, so redirect ONCE
            alert('Please log in first!');
            localStorage.clear(); // Clear any bad data
            window.location.replace('index.html'); // Use replace to prevent back button loop
        }
        return;
    }

    console.log("App started. User ID:", currentUser.user_id);
    await refreshData();
}

async function refreshData() {
    try {
        console.log("=== REFRESH DATA START ===");
        console.log("Base URL:", BASE_URL);
        console.log("User ID:", currentUser.user_id);

        // 1. Fetch Points
        try {
            const pointsRes = await fetch(`${BASE_URL}/users/${currentUser.user_id}`);
            console.log("Points response status:", pointsRes.status);

            if (pointsRes.ok) {
                const userData = await pointsRes.json();
                userPoints = userData.points || 0;
                document.getElementById('user-points').textContent = userPoints;
                console.log("✓ Points loaded:", userPoints);
            }
        } catch (pErr) {
            console.warn("Could not fetch latest points, using 0.", pErr);
        }

        // 2. Fetch Characters - Direct API call
        console.log("Fetching characters from:", `${BASE_URL}/characters/user/${currentUser.user_id}`);

        const charactersRes = await fetch(`${BASE_URL}/characters/user/${currentUser.user_id}`);
        console.log("Characters response status:", charactersRes.status);

        if (!charactersRes.ok) {
            throw new Error(`Failed to fetch characters: ${charactersRes.status} ${charactersRes.statusText}`);
        }

        allCharactersData = await charactersRes.json();
        console.log("✓ Characters data received:", allCharactersData);

        if (!allCharactersData || !Array.isArray(allCharactersData)) {
            console.error("Invalid character data format:", allCharactersData);
            throw new Error("Invalid character data received - not an array");
        }

        console.log("✓ Characters loaded:", allCharactersData.length);
        renderLists();

    } catch (err) {
        console.error("=== CRITICAL ERROR ===");
        console.error("Error type:", err.name);
        console.error("Error message:", err.message);
        console.error("Full error:", err);

        document.getElementById('my-characters-grid').innerHTML =
            `<p style="color: #ff4444; grid-column: 1/-1; text-align: center;">
                        Connection Error: ${err.message}<br><br>
                        Check console (F12) for details.<br>
                        Is your server running at ${BASE_URL}?
                    </p>`;
        document.getElementById('all-characters-grid').innerHTML =
            `<p style="color: #ff4444; grid-column: 1/-1; text-align: center;">
                        Could not load library.<br>
                        ${err.message}
                    </p>`;
    }
}

function renderLists() {
    renderMyCharacters();
    renderLibrary();
}

function renderMyCharacters() {
    const grid = document.getElementById('my-characters-grid');
    // 'owned' should be returned as 1 from SQL query (via the LEFT JOIN)
    const owned = allCharactersData.filter(c => c.owned === 1 || c.owned === true);

    if (owned.length === 0) {
        grid.innerHTML = `<p style="grid-column: 1/-1; color: #888; text-align:center;">No characters yet. Unlock one below!</p>`;
        return;
    }

    grid.innerHTML = owned.map(char => `
                <div class="character-card owned">
                    <div class="character-image-placeholder" onclick="openCharacterModal(${char.character_id})">
                        <img src="${getImagePath(char.image_name, char.character_level)}" class="character-img" onerror="handleImageError(this)">
                    </div>
                    <div class="character-info">
                        <h3 class="character-name">${char.character_name}</h3>
                        <p class="lvl-tag">LVL ${char.character_level || 1}</p>
                        ${char.character_level < 3 ?
            `<button class="action-btn upgrade" onclick="upgradeButtonClicked(${char.character_id}, ${char.points_needed})">UPGRADE (50pts)</button>` :
            `<p class="max-msg">MAX LEVEL</p>`}
                    </div>
                </div>
            `).join('');
}

function renderLibrary() {
    const grid = document.getElementById('all-characters-grid');

    grid.innerHTML = allCharactersData.map(char => {
        const isOwned = char.owned === 1 || char.owned === true;
        return `
                <div class="character-card ${isOwned ? 'unlocked' : 'locked'}">
                    <div class="character-image-placeholder">
                        <img src="${getImagePath(char.image_name, 1)}" 
                             class="character-img" 
                             style="filter: ${isOwned ? 'none' : 'grayscale(1) brightness(0.4)'}"
                             onerror="handleImageError(this)">
                        ${!isOwned ? '<div class="lock-icon">🔒</div>' : ''}
                    </div>
                    <div class="character-info">
                        <h3 class="character-name">${char.character_name}</h3>
                        ${isOwned ?
                '<p class="status-msg" style="color: #00ff00; font-size: 10px;">COLLECTED</p>' :
                `<button class="action-btn unlock" onclick="unlockButtonClicked(${char.character_id}, ${char.points_needed})">
                                UNLOCK (${char.points_needed} pts)
                             </button>`
            }
                    </div>
                </div>
            `}
    ).join('');
}

function unlockButtonClicked(characterId, pointsNeeded) {
    event.stopPropagation();
    // 1. Check points locally first
    if (userPoints < pointsNeeded) {
        popup.show({
            type: 'warning',
            title: 'Insufficient Points',
            description: `You need ${pointsNeeded} points to unlock this character. Complete more challenges to earn points!`,
            animation: 'points',
            buttons: [{ text: 'OK', style: 'primary' }]
        });
        return;
    }
    popup.confirm('Unlock Character',
        'Are you sure you want to unlock this character?',
        () => {
            console.log('User confirmed unlock');
            handleUnlock(characterId, pointsNeeded);
        });
}

async function handleUnlock(id, cost) {

    try {
        // 2. Double check that currentUser exists
        if (!currentUser || !currentUser.user_id) {
            console.error("No user logged in.");
            return alert("You must be logged in to unlock characters.");
        }

        const response = await fetch(`${BASE_URL}/characters/unlock`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                user_id: currentUser.user_id,
                character_id: id
            })
        });

        const result = await response.json();

        // 3. Handle error responses (not OK status)
        if (!response.ok) {
            console.error('Server rejected the request:', result);
            alert(`Unlock failed: ${result.message || 'Unknown error'}`);
            return;
        }

        // 4. Success logic
        if (result.success) {
            popup.show({
                type: 'success',
                title: 'Character Unlocked!',
                description: `You've unlocked ${result.character_name}!`,
                animation: 'unlocked',
                buttons: [{ text: 'OK', style: 'primary' }]
            });
            await refreshData();
        }
    } catch (error) {
        console.error('Network or Parsing error:', error);
        alert('Could not connect to the server.');
    }
}
async function upgradeButtonClicked(characterId, pointsNeeded) {
    event.stopPropagation();
    if (userPoints < 50) {
        console.log('Not enough points to upgrade');
        popup.show({
            type: 'warning',
            title: 'Insufficient Points',
            description: `You need 50 points to upgrade this character. Complete more challenges to earn points!`,
            animation: 'points',
            buttons: [{ text: 'OK', style: 'primary' }]
        });
        return; // Added return here to stop execution
    }
    popup.confirm('Upgrade Character',
        'Are you sure you want to upgrade this character?',
        () => {
            console.log('User confirmed upgrade');
            handleUpgrade(characterId);
        });
}

async function handleUpgrade(id) {
    console.log(userPoints);

    // Get character info BEFORE upgrading
    const character = allCharactersData.find(c => c.character_id === id);
    const currentLevel = character.character_level || 1;
    const newLevel = currentLevel + 1;

    try {
        const response = await fetch(`${BASE_URL}/characters/upgrade`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                user_id: currentUser.user_id,
                character_id: id
            })
        });

        const result = await response.json();

        if (response.ok && result.success) {
            popup.show({
                type: 'success',
                title: 'Character Upgraded!',
                description: `You've upgraded ${character.character_name} to level ${newLevel}!`,
                animation: 'upgraded',
                buttons: [{ text: 'OK', style: 'primary' }]
            });
            await refreshData();
        } else {
            alert(result.message || 'Failed to upgrade character');
        }
    } catch (error) {
        console.error('Upgrade error:', error);
        alert('Error upgrading character. Check console for details.');
    }
}

function getImagePath(name, lvl) {
    const level = lvl || 1;
    // level 1 is name.png and level 2+ is name(2).png
    return level === 1 ? `./imgs/${name}.png` : `./imgs/${name}(${level}).png`;
}

function openCharacterModal(id) {
    currentModalChar = allCharactersData.find(c => c.character_id === id);
    currentPreviewLevel = currentModalChar.character_level || 1;
    updateModal();
    document.getElementById('character-modal').style.display = 'flex';
}

function closeModal() {
    document.getElementById('character-modal').style.display = 'none';
}

function updateModal() {
    if (!currentModalChar) return;
    document.getElementById('modal-character-name').textContent = currentModalChar.character_name;
    document.getElementById('modal-character-img').src = getImagePath(currentModalChar.image_name, currentPreviewLevel);
    document.getElementById('modal-level-text').textContent = `Level ${currentPreviewLevel} View`;

    const dots = document.querySelectorAll('.dot');
    dots.forEach((d, i) => d.classList.toggle('active', i + 1 === currentPreviewLevel));
}

function changePreviewLevel(dir) {
    currentPreviewLevel = ((currentPreviewLevel + dir - 1 + 3) % 3) + 1;
    updateModal();
}

function goToLevel(lvl) {
    currentPreviewLevel = lvl;
    updateModal();
}

function logout() {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    window.location.href = 'index.html';
}

window.addEventListener('DOMContentLoaded', init);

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