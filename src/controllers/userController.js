const userModel = require('../models/userModel');

//function to check if username is valid and exists
module.exports.checkUsernameExists = (req, res, next) => {
    //if there are missing data, return 400 Bad Request
    if (req.body.username == undefined) {
        return res.status(400).json({ message: "Missing required fields" });
    }

    const data = {
        username: req.body.username
    };
    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error checkUsernameExists:", error);
            return res.status(500).json({ message: "Internal Server Error" });
        }
        //if there is one or more objects returned in the results, the username is already associated with another user
        if (results.length > 0) {
            return res.status(409).json({ message: "This username is already associated with another user" });
        }
        else {
            next();
            //calls the next function listed in the routes
        }
    }

    userModel.getUserByUsername(data, callback);
    //call function in the model to execute the sql queries
}

//function to create a new user in the user table
module.exports.createUsername = (req, res, next) => {
    //if there are missing data, return 400 Bad Request
    if (req.body.username == undefined) {
        return res.status(400).json({ message: "Missing required fields" });
    }

    const data = {
        username: req.body.username
    };

    const callback = (error, results, fields) => {
        if (error || results.insertId == undefined) {
            console.error("Error:", error);
            return res.status(500).json({ message: "Internal Server Error" });
        }
        else {
            //save new user_id locally and invoke getUserById
            //this ensures code logic for retrieving a user stays within a single function
            res.locals.user_id = results.insertId;
            next();
        }
    }

    userModel.createUsername(data, callback);
    //call function in the model to execute the sql queries
}

//function to get all users from the user table
module.exports.getAllUsers = (req, res, next) => {
    const data = {};
    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error:", error);
            return res.status(500).json({ message: "Internal Server Error" });
        }
        else {
            return res.status(200).json(results);
            //returns an array of objects 
        }
    }

    //call function in the model to execute the sql queries
    userModel.getUsers(data, callback);
}

//function to get the user by its id from the user table
module.exports.getUserById = (req, res, next) => {
    //if there are missing data, return 400 Bad Request
    if (req.params.id == undefined && res.locals.user_id == undefined) {
        return res.status(400).json({ message: "Missing required fields" });
    }


    //reusing the getUserById for retrieving user details for create user scenario as well
    const data = {
        user_id: (req.params.id == undefined) ? res.locals.user_id : req.params.id
    };
    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error:", error);
            return res.status(500).json({ message: "Internal Server Error" });
        }
        else if (results.length == 0) {
            return res.status(404).json({ message: "User not found" });
        }
        else {
            //if the id is retrieved from the locals, it is updating/retrieving data, so it gives back a 200 OK status
            //if id is retrieved from parameter it is created a new row, thus returning a 201 created status
            if (req.params.id != undefined) {
                return res.status(200).json(results[0]);
            }
            else {
                return res.status(201).json(results[0]);
            }
        }
    }

    userModel.getUsersById(data, callback);
    //call function in the model to execute the sql queries
}

//function to check if username is already associated with another user
module.exports.checkConflict = (req, res, next) => {
    //if there are missing data, return 400 Bad Request
    if (req.body.username == undefined || req.body.points == undefined) {
        return res.status(400).json({ message: "Missing required fields" });
    }

    const data = {
        username: req.body.username,
        user_id: req.params.id
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error checkUsernameConflict:", error);
            return res.status(500).json({ message: "Internal Server Error" });
        }
        if (results.length > 0) {
            return res.status(409).json({ message: "This username is already associated with another user" });
        }
        else {
            next()
        }
    }

    userModel.checkUsernameConflict(data, callback);
    //call function in the model to execute the sql queries
}

//function to update users by its id
module.exports.updateUserById = (req, res, next) => {
    //if there are missing data, return 400 Bad Request
    if (req.params.id == undefined || req.body.username == undefined || req.body.points == undefined) {
        return res.status(400).json({ message: "Missing required fields" });
    }

    const data = {
        username: req.body.username,
        points: req.body.points,
        user_id: req.params.id
    };
    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error:", error);
            return res.status(500).json({ message: "Internal Server Error" });
        }
        else if (results.affectedRows == 0) {
            return res.status(404).json({ message: "User not found" });
        }
        else {
            //calls next function listed in the routes
            next();
        }
    }

    userModel.putUserById(data, callback);
    //call function in the model to execute the sql queries
}

//function to check if user id exists
module.exports.checkIfUserIdExists = (req, res, next) => {
    //if there are missing data, return 400 Bad Request
    if (req.params.id == undefined || req.body.user_id == undefined || req.body.details == undefined) {
        return res.status(400).json({ message: "Missing required fields" });
    }

    const data = {
        user_id: req.body.user_id,
    };
    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error:", error);
            return res.status(500).json({ message: "Internal Server Error" });
        }
        else if (results.length == 0) {
            return res.status(404).json({ message: "User not found" });
        }
        else {
            next();
        }
    }

    userModel.getUsersById(data, callback);
    //call function in the model to execute the sql queries
}
// function to delete user by its id
module.exports.deleteUserById = (req, res, next) => {
    if (req.params.id == undefined) {
        return res.status(400).json({ message: "Missing required fields" });
    }

    const data = {
        user_id: req.params.id
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error:", error);
            return res.status(500).json({ message: "Internal Server Error" });
        }

        if (results.affectedRows == 0) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.status(204).send();
    }

    userModel.deleteUserById(data, callback);
}

module.exports.getUserCompletions = (req, res, next) => {
    if (req.params.id == undefined) {
        return res.status(400).json({ message: "Missing required fields" });
    }

    const data = {
        user_id: req.params.id
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error:", error);
            return res.status(500).json({ message: "Internal Server Error" });
        }
        else {
            return res.status(200).json(results);
        }
    }

    // Adjust model name to match your structure
    userModel.getCompletionsByUserId(data, callback);
}

// function to get top 5 users by points
module.exports.getTopUsers = (req, res, next) => {
    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error:", error);
            return res.status(500).json({ message: "Internal Server Error" });
        }
        return res.status(200).json(results);
    }

    userModel.getTopUsers(callback);
};

// function to get user rank by user id
module.exports.getUserRank = (req, res, next) => {
    if (req.params.id == undefined) {
        return res.status(400).json({ message: "Missing required fields" });
    }

    const data = {
        user_id: req.params.id
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error:", error);
            return res.status(500).json({ message: "Internal Server Error" });
        }
        if (results.length == 0) {
            return res.status(404).json({ message: "User not found" });
        }
        return res.status(200).json({ rank: results[0].user_rank });
    }

    userModel.getUserRank(data, callback);
};

// function to get latest completions for a user
module.exports.getLatestCompletions = (req, res, next) => {
    if (req.params.id == undefined) {
        return res.status(400).json({ message: "Missing required fields" });
    }

    const data = {
        user_id: req.params.id
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error:", error);
            return res.status(500).json({ message: "Internal Server Error" });
        }
        return res.status(200).json(results);
    }

    userModel.getLatestCompletionsByUserId(data, callback);
};