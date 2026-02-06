const userCompletionModel = require('../models/userCompletionModel');

/**
 * Get all completions for a specific user
 * Used to determine which challenges they've completed
 */
module.exports.getUserCompletions = (req, res) => {
    const userId = req.params.userId;

    if (!userId) {
        return res.status(400).json({ message: "User ID is required" });
    }

    const data = {
        user_id: userId
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error fetching user completions:", error);
            return res.status(500).json({ message: "Internal Server Error" });
        }

        // Return array of completions (even if empty)
        return res.status(200).json(results);
    };

    userCompletionModel.getUserCompletions(data, callback);
};

/**
 * Check if user has completed a specific challenge
 */
module.exports.checkUserCompletion = (req, res) => {
    const userId = req.params.userId;
    const challengeId = req.params.challengeId;

    if (!userId || !challengeId) {
        return res.status(400).json({ message: "User ID and Challenge ID are required" });
    }

    const data = {
        user_id: userId,
        challenge_id: challengeId
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error checking completion:", error);
            return res.status(500).json({ message: "Internal Server Error" });
        }

        // Return whether the user has completed this challenge
        return res.status(200).json({
            completed: results.length > 0,
            completion: results.length > 0 ? results[0] : null
        });
    };

    userCompletionModel.checkCompletion(data, callback);
};
// function to create a new completion record
module.exports.createCompletion = (req, res, next) => {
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
        else {
            res.locals.complete_id = results.insertId;
            res.locals.challenge_id = req.params.id;
            res.locals.user_id = req.body.user_id;
            next()
        }
    }

    userCompletionModel.createCompletion(data, callback);
};

// function to add points to user after completing a challenge
module.exports.addPointsToUser = (req, res, next) => {
    const userModel = require('../models/userModel');
    const challengeModel = require('../models/wellnessChallengeModel');

    const challengeData = {
        challenge_id: res.locals.challenge_id
    };

    challengeModel.getChallengeById(challengeData, (error, challengeResults) => {
        if (error || !challengeResults || challengeResults.length === 0) {
            console.error("Error getting challenge:", error);
            return res.status(500).json({ message: "Error fetching challenge" });
        }

        const challenge = challengeResults[0];
        const pointsToAdd = challenge.points;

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

//function to get the completion details along with points earned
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
            const response = {
                ...results[0],
                points_earned: res.locals.pointsEarned,
                total_points: res.locals.totalPoints,
                current_streak: res.locals.current_streak,
                longest_streak: res.locals.longest_streak
            };
            return res.status(201).json(response);
        }
    }

    userCompletionModel.getCompletion(data, callback);
};


//functions to get all users who have completed a specific challenge
module.exports.getUsersByChallengeId = (req, res, next) => {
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
        return res.status(200).json(results);
    };

    userCompletionModel.getUsersByChallengeId(data, callback);
};