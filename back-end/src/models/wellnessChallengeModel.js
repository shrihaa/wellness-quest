const pool = require("../services/db");

//function that contains the sql query to create a challenge in the wellnesschallenge table.
module.exports.createChallenge = (data, callback) => {
    const SQLSTATEMENT = `
        INSERT INTO wellnesschallenge (description, creator_id, points)
        VALUES (?, ?, ?)
    `;

    const VALUES = [data.description, data.user_id, data.points]
    //pass in values given in the parameter and body of the request
    pool.query(SQLSTATEMENT, VALUES, callback);
}

//function that contains the sql query to retrieve a challenge by its id
module.exports.getChallengeById = (data, callback) => {
    const SQLSTATEMENT = `
        SELECT challenge_id, description, creator_id, points 
        FROM wellnesschallenge
        WHERE challenge_id = ?
    `;

    const VALUES = [data.challenge_id];
    //pass in values given in the parameter and body of the request
    pool.query(SQLSTATEMENT, VALUES, callback);
}

//function that contains the sql query to retrieve all challenges in the wellnesschallenge table
module.exports.getChallenges = (data, callback) => {
    const SQLSTATEMENT = `
        SELECT challenge_id, description, creator_id, points
        FROM wellnesschallenge
    `;

    const VALUES = []
    //pass in empty array as no values are needed
    pool.query(SQLSTATEMENT, VALUES, callback);
}

//function that contains the sql query to delete a challenge by its id
module.exports.deleteChallengeById = (data, callback) => {
    const SQLSTATEMENT = `
        DELETE FROM usercompletion
        WHERE challenge_id = ?;
        DELETE FROM wellnesschallenge
        WHERE challenge_id = ?;
    `;

    const VALUES = [data.id, data.id]
    //pass in values given in the parameter and body of the request
    pool.query(SQLSTATEMENT, VALUES, callback);
}

//function that contains the sql query to retrieve a challenge by its id
module.exports.getChallengeById = (data, callback) => {
    const SQLSTATEMENT = `
        SELECT challenge_id, description, creator_id, points 
        FROM wellnesschallenge 
        WHERE challenge_id = ?
    `;

    const VALUES = [data.challenge_id]
    //pass in values given in the parameter and body of the request
    pool.query(SQLSTATEMENT, VALUES, callback);
}

//function that contains the sql query to update a challenge by its challenge id
module.exports.putChallengeById = (data, callback) => {
    const SQLSTATEMENT = `
        UPDATE wellnesschallenge
        SET description = ?, points = ?
        WHERE challenge_id = ?
    `;

    const VALUES = [data.description, data.points, data.challenge_id]
    //pass in values given in the parameter and body of the request
    pool.query(SQLSTATEMENT, VALUES, callback);
}

//function that contains the sql query to update the points in the wellness challenge table for a given challenge_id
module.exports.updatePoints = (data, callback) => {
    const SQLSTATEMENT = `
       UPDATE wellnesschallenge
       SET points = points + 1
       WHERE challenge_id = ?
    `;

    const VALUES = [data.challenge_id]
    //pass in values given in the parameter and body of the request
    pool.query(SQLSTATEMENT, VALUES, callback);
}


