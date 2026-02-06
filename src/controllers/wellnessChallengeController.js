const wellnessChallengeModel = require('../models/wellnessChallengeModel');

//function to create a challenge in teh wellnesschallenge table
module.exports.createWellnessChallenge = (req, res, next) => {
    if (req.body.user_id == undefined || req.body.description == undefined || req.body.points == undefined) {
        return res.status(400).json({ message: "Missing required fields" });
    }
    //if there are missing data, return 400 Bad Request
    const data = {
        description: req.body.description,
        user_id: req.body.user_id,
        points: req.body.points
    };
    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error:", error);
            return res.status(500).json({ message: "Internal Server Error" });
        }
        else {
            //saves the newly created challenge's id to locals
            res.locals.challenge_id = results.insertId;
            next();
            //calls the next function listed in the routes
        }
    }

    wellnessChallengeModel.createChallenge(data, callback);
    //call function in the model to execute the sql queries
}

//function to retrieve a challenge by its id
module.exports.getChallengeById = (req, res, next) => {
    if (req.params.id == undefined && res.locals.challenge_id == undefined) {
        return res.status(400).json({ message: "Missing required fields" });
    }
    //if there are missing data, return 400 Bad Request
    const data = {
        challenge_id: (req.params.id == undefined) ? res.locals.challenge_id : req.params.id
    };
    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error:", error);
            return res.status(500).json({ message: "Internal Server Error" });
        }
        else if (results.length == 0) {
            return res.status(404).json({ message: "Challenge not found" });
        }
        else {
            //if the id is retrieved from the locals, it is updating/retrieving data, so it gives back a 200 OK status
            //if id is retrieved from parameter it is created a new row, thus returning a 201 created status
            if (req.params.id == undefined) {
                return res.status(201).json(results[0]);
            }
            else {
                return res.status(200).json(results[0]);
            }

        }
    }

    wellnessChallengeModel.getChallengeById(data, callback);
    //call function in the model to execute the sql queries
}

//function to retrieve all the challenges in the wellnesschallenge table
module.exports.getAllChallenges = (req, res, next) => {
    const data = {};
    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error:", error);
            return res.status(500).json({ message: "Internal Server Error" });
        }
        else {
            return res.status(200).json(results);
        }
    }

    wellnessChallengeModel.getChallenges(data, callback);
    //call function in the model to execute the sql queries
}

//function to check if a challenge exists
module.exports.checkChallengeExists = (req, res, next) => {
    if (req.params.id == undefined) {
        return res.status(400).json({ message: "Missing required fields" });
    }
    //if there are missing data, return 400 Bad Request
    const data = {
        challenge_id: req.params.id
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error checkChallengeExists:", error);
            return res.status(500).json({ message: "Internal Server Error" });
        }
        else if (results.length == 0) {
            return res.status(404).json({ message: "Challenge not found" });
        }
        else {
            next();
            //calls next function listed in the routes
        }
    }

    wellnessChallengeModel.getChallengeById(data, callback);
    //call function in the model to execute the sql queries
}

//function to delete a challenge by its id
module.exports.deleteChallengeById = (req, res, next) => {
    if (req.params.id == undefined) {
        return res.status(400).json({ message: "Missing required fields" });
    }
    //if there are missing data, return 400 Bad Request
    const data = {
        challenge_id: req.params.id  // FIXED: Changed from 'id' to 'challenge_id' to match model expectations
    };
    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error deleteChallengeById:", error);
            return res.status(500).json({ message: "Internal Server Error" });
        }
        //if no rows were deleted, the challenge is not found
        if (results.affectedRows == 0) {
            return res.status(404).json({ message: "Challenge not found or already deleted" });
        }
        else {
            return res.status(204).json();
        }
    }

    wellnessChallengeModel.deleteChallengeById(data, callback);
    //call function in the model to execute the sql queries
}

//function to check if the user is the owner of the challenge
module.exports.checkIfUserIsOwner = (req, res, next) => {
    if (req.params.id == undefined || req.body.user_id == undefined || req.body.description == undefined || req.body.points == undefined) {
        return res.status(400).json({ message: "Missing required fields" });
    }
    //if there are missing data, return 400 Bad Request
    const data = {
        challenge_id: req.params.id
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error checkChallengeOwnership:", error);
            return res.status(500).json({ message: "Internal Server Error" });
        }
        else if (results.length == 0) {
            return res.status(404).json({ message: "Challenge not found" });
        }
        else if (results[0].creator_id != req.body.user_id) {
            return res.status(403).json({ message: "This is not the correct owner" });
        }
        else {
            next();
            //calls next function listed in the routes
        }
    }

    wellnessChallengeModel.getChallengeById(data, callback);
    //call function in the model to execute the sql queries
}

//function to update a challenge by its id
module.exports.updateChallengeById = (req, res, next) => {
    if (req.params.id == undefined || req.body.user_id == undefined || req.body.description == undefined || req.body.points == undefined) {
        return res.status(400).json({ message: "Missing required fields" });
    }
    //if there are missing data, return 400 Bad Request
    const data = {
        challenge_id: req.params.id,
        description: req.body.description,
        points: req.body.points
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error updateChallenge:", error);
            return res.status(500).json({ message: "Internal Server Error" });
        }
        else if (results.affectedRows == 0) {
            return res.status(404).json({ message: "Challenge not found" });
        }
        else {
            next();
            //calls next function listed in the routes
        }
    }

    wellnessChallengeModel.putChallengeById(data, callback);
    //call function in the model to execute the sql queries
}

//function to update points
module.exports.updatePoints = (req, res, next) => {
    if (req.params.id == undefined || req.body.user_id == undefined || req.body.details == undefined) {
        return res.status(400).json({ message: "Missing required fields" });
    }
    //if there are missing data, return 400 Bad Request
    const data = {
        challenge_id: req.params.id,
        user_id: req.body.user_id,
        details: req.body.details
    };
    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error:", error);
            return res.status(500).json({ message: "Internal Server Error" });
        }
        else if (results.affectedRows == 0) {
            return res.status(404).json({ message: "User or Challenge not found" })
        }
        else {
            next();
            //calls next function listed in the routes
        }
    }

    wellnessChallengeModel.updatePoints(data, callback);
    //call function in the model to execute the sql queries
}

// Function to delete a challenge
module.exports.deleteChallenge = (req, res, next) => {
    if (req.params.id == undefined) {
        return res.status(400).json({ message: "Missing required fields" });
    }

    const data = {
        challenge_id: req.params.id
    };

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error:", error);
            return res.status(500).json({ message: "Internal Server Error" });
        }
        else if (results.affectedRows == 0) {
            return res.status(404).json({ message: "Challenge not found" });
        }
        else {
            return res.status(200).json({
                message: "Challenge deleted successfully",
                challenge_id: data.challenge_id
            });
        }
    }

    wellnessChallengeModel.deleteChallengeById(data, callback);
}