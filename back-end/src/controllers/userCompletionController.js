const userCompletionModel = require('../models/userCompletionModel');

//function to create a completion in the usercompletion table
module.exports.createCompletion = (req, res, next) => {
    //if there are missing data, return 400 Bad Request
    if (req.params.id == undefined || req.body.user_id == undefined || req.body.details == undefined) {
        return res.status(400).json({ message: " Missing required fields" });
    }
    
    const data = {
        challenge_id: req.params.id,
        user_id: req.body.user_id,
        details: req.body.details
    };
    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error", error);
            return res.status(500).json({ message: "Internal Server Error" });
        }
        else if (results.affectedRows == 0) {
            return res.status(404).json({ message: "User or Challenge not found" })
        }
        //if no rows were added, return 404 Not Found
        else {
            // saved the id of the newly added row to locals so that it can be used in the next function
            res.locals.complete_id = results.insertId
            // calls the next function listed in the routes
            next()
        }
    }

    userCompletionModel.createCompletion(data, callback);
    //call function in the model to execute the sql queries
}

//function to create a completion in the usercompletion table
module.exports.getCompletion = (req, res, next) => {
    //if there are missing data, return 400 Bad Request
    if (req.params.id == undefined || req.body.user_id == undefined || req.body.details == undefined) {
        return res.status(400).json({ message: " Missing required fields" });
    }

    const data = {
        complete_id: res.locals.complete_id
    };
    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error", error);
            return res.status(500).json({ message: "Internal Server Error" });
        }
        else {
            return res.status(201).json(results[0]);
            //returns an object
        }
    }

    userCompletionModel.getCompletion(data, callback);
    //call function in the model to execute the sql queries
}

//function to get users by the challenge id
module.exports.getUsersByChallengeId = (req, res, next) => {
    //if there are missing data, return 400 Bad Request
    if (req.params.id == undefined) {
        return res.status(400).json({ message: "Missing required fields" });
    }

    data = {
        challenge_id: req.params.id
    }

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error getting users by challenge:", error);
            return res.status(500).json({ message: "Internal Server Error" });
        }
        if (results.length == 0) {
            return res.status(404).json({ message: "Challenge has no attempts" });
        }
        //if no rows were returned, return 404 Not Found
        return res.status(200).json(results);
        //returns an array of objects of the specified challenge id
    };

    userCompletionModel.getUsersByChallengeId(data, callback);
    //call function in the model to execute the sql queries
};

