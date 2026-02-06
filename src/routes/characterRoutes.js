const express = require('express');
const router = express.Router();
const characterController = require('../controllers/characterController');

// 1. Get all characters + user ownership status
router.get('/user/:userId', characterController.getUserCharacters);

// 2. Unlock a new character
router.post('/unlock', characterController.unlockCharacter);

// 3. Upgrade an existing character
router.post('/upgrade', characterController.upgradeCharacter);

module.exports = router;