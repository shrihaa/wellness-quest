const pool = require("../services/db");

// Create a completion in the usercompletion table
module.exports.createCompletion = (data, callback) => {
    const SQLSTATEMENT = `
        INSERT INTO usercompletion (challenge_id, user_id, details)
        VALUES (?, ?, ?)
    `;

    const VALUES = [data.challenge_id, data.user_id, data.details];
    pool.query(SQLSTATEMENT, VALUES, callback);
}

// Retrieve completion from the usercompletion table by completion id
module.exports.getCompletion = (data, callback) => {
    const SQLSTATEMENT = `
        SELECT completion_id AS complete_id, challenge_id, user_id, details
        FROM usercompletion
        WHERE completion_id = ?
    `;
    const VALUES = [data.complete_id];
    pool.query(SQLSTATEMENT, VALUES, callback);
}

// Retrieve users from usercompletion table of specified challenge id
module.exports.getUsersByChallengeId = (data, callback) => {
    const SQLSTATEMENT = `
        SELECT user_id, details 
        FROM usercompletion 
        WHERE challenge_id = ?
    `;
    const VALUES = [data.challenge_id];
    pool.query(SQLSTATEMENT, VALUES, callback);
}

// **NEW** Check if user has already completed a challenge
module.exports.checkCompletion = (data, callback) => {
    const SQLSTATEMENT = `
        SELECT completion_id, challenge_id, user_id, details, completion_date
        FROM usercompletion 
        WHERE user_id = ? AND challenge_id = ?
    `;
    const VALUES = [data.user_id, data.challenge_id];
    pool.query(SQLSTATEMENT, VALUES, callback);
}

// **NEW** Get all completions for a specific user
module.exports.getUserCompletions = (data, callback) => {
    const SQLSTATEMENT = `
        SELECT uc.completion_id, uc.challenge_id, uc.user_id, uc.details, uc.completion_date,
               wc.description, wc.points
        FROM usercompletion uc
        JOIN wellnesschallenge wc ON uc.challenge_id = wc.challenge_id
        WHERE uc.user_id = ?
        ORDER BY uc.completion_date DESC
    `;
    const VALUES = [data.user_id];
    pool.query(SQLSTATEMENT, VALUES, callback);
}