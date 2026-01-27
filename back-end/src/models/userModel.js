const pool = require("../services/db");

//function that contains the sql query to retrieve users by its username.
module.exports.getUserByUsername = (data, callback) => {
    const SQLSTATEMENT = `
        SELECT user_id, username, points 
        FROM user 
        WHERE username = ?
    `;
    
    const VALUES = [data.username];
    //pass in values given in the parameter and body of the request
    pool.query(SQLSTATEMENT, VALUES, callback);
}

//function that contains the sql query to create a username in the user table.
module.exports.createUsername = (data, callback) =>
{
    //default points is 0
    const SQLSTATEMENT = `
        INSERT INTO user (username)
        VALUES (?) 
    `;

    const VALUES = [data.username]
    //pass in values given in the parameter and body of the request
    pool.query(SQLSTATEMENT, VALUES, callback);
}

//function that contains the sql query to retrieve all users in the user table.
module.exports.getUsers = (data, callback) =>
{
    const SQLSTATEMENT = `
        SELECT * FROM user
    `;

    const VALUES = []
    //empty array because no request body/parameter needed
    pool.query(SQLSTATEMENT, VALUES, callback);
}

//function that contains the sql query to retrieve all users given a specific user_id.
module.exports.getUsersById = (data, callback) =>
{
    const SQLSTATEMENT = `
        SELECT * FROM user
        WHERE user_id = ?
    `;

    const VALUES = [data.user_id]
    //pass in values given in the parameter and body of the request
    pool.query(SQLSTATEMENT, VALUES, callback);
}

//function that contains the sql query to check for conflict with the username
module.exports.checkUsernameConflict = (data, callback) => {
    const SQLSTATEMENT = `
        SELECT user_id 
        FROM user 
        WHERE username = ? AND user_id != ?
    `;
    
    const VALUES = [data.username, data.user_id];
    //pass in values given in the parameter and body of the request
    pool.query(SQLSTATEMENT, VALUES, callback);
}

//function that contains the sql query to update the user by its id.
module.exports.putUserById = (data, callback) =>
{
    const SQLSTATEMENT = `
        UPDATE user
        SET username = ?, points = ?
        WHERE user_id = ?
    `;

    const VALUES = [data.username, data.points, data.user_id]
    //pass in values given in the parameter and body of the request
    pool.query(SQLSTATEMENT, VALUES, callback);
}