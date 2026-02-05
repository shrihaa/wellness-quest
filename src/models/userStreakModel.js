const pool = require('../services/db');

// Get streak data for a user
const getUserStreak = (data, callback) => {
    const sql = `SELECT * FROM UserStreak WHERE user_id = ?`;
    pool.query(sql, [data.user_id], callback);
};

// Create initial streak record for new user
const createUserStreak = (data, callback) => {
    const sql = `INSERT INTO UserStreak (user_id, current_streak, longest_streak) VALUES (?, 0, 0)`;
    pool.query(sql, [data.user_id], callback);
};

// Update streak data
const updateUserStreak = (data, callback) => {
    const sql = `UPDATE UserStreak 
                 SET current_streak = ?, 
                     longest_streak = ?, 
                     last_completed_date = ? 
                 WHERE user_id = ?`;
    pool.query(sql, [
        data.current_streak,
        data.longest_streak,
        data.last_completed_date,
        data.user_id
    ], callback);
};

// Upsert (Insert or Update) streak data
const upsertUserStreak = (data, callback) => {
    const sql = `INSERT INTO UserStreak (user_id, current_streak, longest_streak, last_completed_date)
                 VALUES (?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE
                 current_streak = VALUES(current_streak),
                 longest_streak = VALUES(longest_streak),
                 last_completed_date = VALUES(last_completed_date)`;
    pool.query(sql, [
        data.user_id,
        data.current_streak,
        data.longest_streak,
        data.last_completed_date
    ], callback);
};

module.exports = {
    getUserStreak,
    createUserStreak,
    updateUserStreak,
    upsertUserStreak
};