const express = require('express');
const router = express.Router();
const characterController = require('../controllers/characterController');

// 1. Get all characters + user ownership status
// Used by: fetchUserCharacters(userId)
router.get('/user/:userId', characterController.getUserCharacters);

// 2. Unlock a new character
// Used by: unlockCharacter(characterId)
router.post('/unlock', characterController.unlockCharacter);

// 3. Upgrade an existing character
// Used by: upgradeCharacterAPI(userId, characterId)
router.post('/upgrade', characterController.upgradeCharacter);

module.exports = router;