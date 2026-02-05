const pool = require('../services/db');

// Link character to user at Level 1
module.exports.unlockForUser = (data, callback) => {
    const query = 'INSERT INTO UserCharacter (user_id, character_id, character_level) VALUES (?, ?, 1)';
    pool.query(query, [data.user_id, data.character_id], callback);
};

// Increase character level
module.exports.upgradeLevel = (data, callback) => {
    const query = 'UPDATE UserCharacter SET character_level = character_level + 1 WHERE user_id = ? AND character_id = ?';
    pool.query(query, [data.user_id, data.character_id], callback);
};

// Check if user already owns a character
module.exports.checkOwnership = (data, callback) => {
    const query = 'SELECT * FROM UserCharacter WHERE user_id = ? AND character_id = ?';
    pool.query(query, [data.user_id, data.character_id], callback);
};

// Get current level of user's character
module.exports.getCharacterLevel = (data, callback) => {
    const query = 'SELECT character_level FROM UserCharacter WHERE user_id = ? AND character_id = ?';
    pool.query(query, [data.user_id, data.character_id], callback);
};

