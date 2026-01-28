const pool = require("../services/db");

//function that contains the sql query to create a completion in the usercompletion table.
module.exports.createCompletion = (data, callback) => {
    const SQLSTATEMENT = `
        INSERT INTO usercompletion (challenge_id, user_id, details)
        VALUES (?, ?, ?)
    `;

    const VALUES = [data.challenge_id, data.user_id, data.details]
    //pass in values given in the parameter and body of the request
    pool.query(SQLSTATEMENT, VALUES, callback);
}

//function that contains the sql query to retrieve completion from the usercompletion table by completion id
module.exports.getCompletion = (data, callback) => {
    const SQLSTATEMENT = `
        SELECT completion_id AS complete_id, challenge_id, user_id, details
        FROM usercompletion
        WHERE completion_id = ?
    `;
    const VALUES = [data.complete_id]
    //pass in values given in the parameter and body of the request
    pool.query(SQLSTATEMENT, VALUES, callback);
}

//function that contains the sql query to retrieve users from usercompletion table of specified challenge id
module.exports.getUsersByChallengeId = (data, callback) => {
    const SQLSTATEMENT = `
        SELECT user_id, details 
        FROM usercompletion 
        WHERE challenge_id = ?
    `;
    const VALUES = [data.challenge_id] 
    //pass in values given in the parameter and body of the request
    pool.query(SQLSTATEMENT, VALUES, callback);
}

