const pool = require("../services/db");

// Create a challenge in the wellnesschallenge table
module.exports.createChallenge = (data, callback) => {
    const SQLSTATEMENT = `
        INSERT INTO wellnesschallenge (description, creator_id, points)
        VALUES (?, ?, ?)
    `;
    const VALUES = [data.description, data.user_id, data.points];
    pool.query(SQLSTATEMENT, VALUES, callback);
}

// Retrieve a challenge by its id
module.exports.getChallengeById = (data, callback) => {
    const SQLSTATEMENT = `
        SELECT challenge_id, description, creator_id, points 
        FROM wellnesschallenge
        WHERE challenge_id = ?
    `;
    const VALUES = [data.challenge_id];
    pool.query(SQLSTATEMENT, VALUES, callback);
}

// Retrieve all challenges in the wellnesschallenge table
module.exports.getChallenges = (data, callback) => {
    const SQLSTATEMENT = `
        SELECT challenge_id, description, creator_id, points
        FROM wellnesschallenge
    `;
    const VALUES = [];
    pool.query(SQLSTATEMENT, VALUES, callback);
}

// Delete a challenge by its id (with proper CASCADE handling)
module.exports.deleteChallengeById = (data, callback) => {
    // First delete completions, then delete challenge
    const SQLSTATEMENT = `
        DELETE FROM usercompletion WHERE challenge_id = ?;
        DELETE FROM wellnesschallenge WHERE challenge_id = ?;
    `;
    const VALUES = [data.id, data.id];
    pool.query(SQLSTATEMENT, VALUES, callback);
}

// Update a challenge by its challenge id
module.exports.putChallengeById = (data, callback) => {
    const SQLSTATEMENT = `
        UPDATE wellnesschallenge
        SET description = ?, points = ?
        WHERE challenge_id = ?
    `;
    const VALUES = [data.description, data.points, data.challenge_id];
    pool.query(SQLSTATEMENT, VALUES, callback);
}

// Delete a challenge by its challenge id
module.exports.deleteChallengeById = (data, callback) => {
    const SQLSTATEMENT = `
        DELETE FROM wellnesschallenge
        WHERE challenge_id = ?
    `;
    const VALUES = [data.challenge_id];
    pool.query(SQLSTATEMENT, VALUES, callback);
}