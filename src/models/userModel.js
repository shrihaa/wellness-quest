const pool = require("../services/db");

// Get user by username (for login) - returns user with password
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
        callback(null, results.length > 0 ? results[0] : null);
    });
};

// Create user with password (for signup)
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

// Get all users (don't return passwords)
module.exports.getUsers = (callback) => {
    const SQLSTATEMENT = `
        SELECT user_id, username, points FROM User
    `;

    pool.query(SQLSTATEMENT, [], callback);
};

// Get user by ID (don't return password)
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
// Delete user by ID
module.exports.deleteUserById = (data, callback) => {
    const SQLSTATEMENT = `
        DELETE FROM User 
        WHERE user_id = ?
    `;

    const VALUES = [data.user_id];
    pool.query(SQLSTATEMENT, VALUES, callback);
};

module.exports.getCompletionsByUserId = (data, callback) => {
    const SQLSTATEMENT = `
        SELECT * FROM usercompletion
        WHERE user_id = ?
    `;
    const VALUES = [data.user_id];
    pool.query(SQLSTATEMENT, VALUES, callback);
}

// Get top 5 users by points (for leaderboard)
module.exports.getTopUsers = (callback) => {
    const SQLSTATEMENT = `
        SELECT user_id, username, points 
        FROM User 
        ORDER BY points DESC 
        LIMIT 5
    `;

    pool.query(SQLSTATEMENT, [], callback);
};

// Get user rank by points
module.exports.getUserRank = (data, callback) => {
    const SQLSTATEMENT = `
        SELECT COUNT(*) + 1 as user_rank
        FROM User
        WHERE points > (
            SELECT points FROM User WHERE user_id = ?
        )
    `;

    const VALUES = [data.user_id];
    pool.query(SQLSTATEMENT, VALUES, callback);
};

// Get top 5 latest completed challenges by user
module.exports.getLatestCompletionsByUserId = (data, callback) => {
    const SQLSTATEMENT = `
        SELECT
            c.completion_id,
            c.challenge_id,
            c.user_id,
            c.details,
            c.completion_date,
            wc.description,
            wc.points
        FROM usercompletion c
        INNER JOIN wellnesschallenge wc ON c.challenge_id = wc.challenge_id
        WHERE c.user_id = ?
        ORDER BY c.completion_date DESC
        LIMIT 5
    `;
    const VALUES = [data.user_id];
    pool.query(SQLSTATEMENT, VALUES, callback);
};