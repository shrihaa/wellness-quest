const authModel = require('../models/authModel');
const userCharacterModel = require('../models/userCharacterModel');

// Register a user
module.exports.register = (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
    }

    // Pass RAW data to model (Model handles hashing)
    authModel.register({ username, password }, (error, userResult) => {
        if (error) {
            console.error("Registration Error:", error);
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ message: "Username already exists" });
            }
            return res.status(500).json({ message: "Internal Server Error" });
        }

        const userId = userResult.user_id;

        // Give user their starter characters
        userCharacterModel.initializeDefaultCharacters({ user_id: userId }, (charError, charResults) => {
            if (charError) {
                console.error("Starter Character Error:", charError);
                // We still return 201 because the user account was created successfully
            }

            return res.status(201).json({
                message: "User registered successfully",
                user_id: userId,
                username: userResult.username
            });
        });
    });
};

// Login a user
module.exports.login = (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
    }

    authModel.login({ username, password }, (error, loginResult) => {
        if (error) {
            console.error("Login Error:", error);
            return res.status(500).json({ message: "Internal Server Error" });
        }

        if (loginResult === null) {
            return res.status(404).json({ message: "User not found" });
        }

        if (loginResult === false) {
            return res.status(401).json({ message: "Invalid password" });
        }

        // Success: Return token and user info
        return res.status(200).json({
            message: "Login successful",
            token: loginResult.token,
            user_id: loginResult.user_id,
            username: loginResult.username,
            points: loginResult.points
        });
    });
};

// Helper function to check and reset streak if needed
function checkAndResetStreak(userId, callback) {
    const todayDate = new Date().toISOString().split('T')[0];
    const yesterdayDate = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    userStreakModel.getUserStreak({ user_id: userId }, (error, results) => {
        if (error || !results || results.length === 0) {
            // No streak data or error, just continue
            return callback();
        }

        const streakData = results[0];
        const lastCompletedDate = streakData.last_completed_date;

        if (!lastCompletedDate) {
            return callback();
        }

        // Convert date to string
        const lastCompletedStr = lastCompletedDate instanceof Date
            ? lastCompletedDate.toISOString().split('T')[0]
            : String(lastCompletedDate).split(' ')[0];

        // If last completion was before yesterday, reset current streak
        if (lastCompletedStr < yesterdayDate) {
            const updateData = {
                user_id: userId,
                current_streak: 0,
                longest_streak: streakData.longest_streak,
                last_completed_date: lastCompletedStr
            };

            userStreakModel.updateUserStreak(updateData, (error) => {
                if (error) {
                    console.error("Error resetting streak:", error);
                }
                callback();
            });
        } else {
            callback();
        }
    });
}