const pool = require('../services/db');

// Get all characters in the game
module.exports.getAllCharacters = (callback) => {
    const query = 'SELECT * FROM `Character` ORDER BY points_needed ASC';
    pool.query(query, callback);
};

// Get character details (used to check costs)
module.exports.getCharacterById = (data, callback) => {
    const query = 'SELECT * FROM `Character` WHERE character_id = ?';
    pool.query(query, [data.character_id], callback);
};

// Admin: Create new character
module.exports.createCharacter = (data, callback) => {
    const query = 'INSERT INTO `Character` (character_name, points_needed, image_name) VALUES (?, ?, ?)';
    pool.query(query, [data.character_name, data.points_needed, data.image_name], callback);
};

module.exports.initializeDefaultCharacters = (data, callback) => {
    
}