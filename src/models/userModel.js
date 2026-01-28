const pool = require("../services/db");

// Get user by username (for login) - FIXED
module.exports.getUserByUsername = (username, callback) => {
    const SQLSTATEMENT = `
        SELECT user_id, username, password, points 
        FROM User 
        WHERE username = ?
    `;

    const VALUES = [username];

    pool.query(SQLSTATEMENT, VALUES, (err, results) => {
        if (err) {
            return callback(err, null);
        }
        // Return first user or null if not found
        callback(null, results[0] || null);
    });
};

// Create user with password (for signup) - NEW
module.exports.createUser = (data, callback) => {
    const SQLSTATEMENT = `
        INSERT INTO User (username, password, points)
        VALUES (?, ?, 0) 
    `;

    const VALUES = [data.username, data.password];

    pool.query(SQLSTATEMENT, VALUES, (err, results) => {
        if (err) {
            return callback(err, null);
        }
        // Return the new user ID
        callback(null, results.insertId);
    });
};

// Get all users
module.exports.getUsers = (callback) => {
    const SQLSTATEMENT = `
        SELECT user_id, username, points FROM User
    `;

    pool.query(SQLSTATEMENT, [], callback);
};

// Get user by ID
module.exports.getUsersById = (data, callback) => {
    const SQLSTATEMENT = `
        SELECT user_id, username, points FROM User
        WHERE user_id = ?
    `;

    const VALUES = [data.user_id];
    pool.query(SQLSTATEMENT, VALUES, callback);
};

// Check username conflict
module.exports.checkUsernameConflict = (data, callback) => {
    const SQLSTATEMENT = `
        SELECT user_id 
        FROM User 
        WHERE username = ? AND user_id != ?
    `;

    const VALUES = [data.username, data.user_id];
    pool.query(SQLSTATEMENT, VALUES, callback);
};

// Update user by ID
module.exports.putUserById = (data, callback) => {
    const SQLSTATEMENT = `
        UPDATE User
        SET username = ?, points = ?
        WHERE user_id = ?
    `;

    const VALUES = [data.username, data.points, data.user_id];
    pool.query(SQLSTATEMENT, VALUES, callback);
};