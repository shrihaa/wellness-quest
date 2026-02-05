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