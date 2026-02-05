const userCompletionModel = require('../models/userCompletionModel');
const userModel = require('../models/userModel');
const challengeModel = require('../models/wellnessChallengeModel');
const streakController = require('./userStreakController');

//function to create a completion in the usercompletion table
module.exports.createCompletion = (req, res, next) => {
    //if there are missing data, return 400 Bad Request
    if (req.params.id == undefined || req.body.user_id == undefined || req.body.details == undefined) {
        return res.status(400).json({ message: "Missing required fields" });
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
            res.locals.complete_id = results.insertId;
            res.locals.challenge_id = req.params.id;
            res.locals.user_id = req.body.user_id;
            // calls the next function listed in the routes
            next()
        }
    }

    userCompletionModel.createCompletion(data, callback);
    //call function in the model to execute the sql queries
}

// NEW FUNCTION: Add points to user after completion
module.exports.addPointsToUser = (req, res, next) => {
    const challengeData = {
        challenge_id: res.locals.challenge_id
    };

    // First, get the challenge to find out how many points it's worth
    challengeModel.getChallengeById(challengeData, (error, challengeResults) => {
        if (error || !challengeResults || challengeResults.length === 0) {
            console.error("Error getting challenge:", error);
            return res.status(500).json({ message: "Error fetching challenge" });
        }

        const challenge = challengeResults[0];
        const pointsToAdd = challenge.points;

        // Get current user data
        const userData = {
            user_id: res.locals.user_id
        };

        userModel.getUsersById(userData, (error, userResults) => {
            if (error || !userResults || userResults.length === 0) {
                console.error("Error getting user:", error);
                return res.status(500).json({ message: "Error fetching user" });
            }

            const user = userResults[0];
            const newPoints = user.points + pointsToAdd;

            // Update user points
            const updateData = {
                user_id: res.locals.user_id,
                username: user.username,
                points: newPoints
            };

            userModel.putUserById(updateData, (error, updateResults) => {
                if (error) {
                    console.error("Error updating points:", error);
                    return res.status(500).json({ message: "Error updating points" });
                }

                res.locals.pointsEarned = pointsToAdd;
                res.locals.totalPoints = newPoints;
                next();
            });
        });
    });
};

//function to get completion details after creating
module.exports.getCompletion = (req, res, next) => {
    const data = {
        complete_id: res.locals.complete_id
    };
    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error", error);
            return res.status(500).json({ message: "Internal Server Error" });
        }
        else {
            // Include points earned and streak info in the response
            const response = {
                ...results[0],
                points_earned: res.locals.pointsEarned,
                total_points: res.locals.totalPoints,
                current_streak: res.locals.current_streak,
                longest_streak: res.locals.longest_streak
            };
            return res.status(201).json(response);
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