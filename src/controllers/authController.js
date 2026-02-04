const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const Challenge = require('../models/wellnessChallengeModel');

const secretKey = process.env.JWT_SECRET_KEY;
const tokenDuration = process.env.JWT_EXPIRES_IN;
const tokenAlgorithm = process.env.JWT_ALGORITHM;

const authController = {
    // Register/Signup
    register: (req, res) => {
        const { username, password } = req.body;

        // Validation
        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide username and password'
            });
        }

        if (username.length < 5) {
            return res.status(400).json({
                success: false,
                message: 'Username must be at least 5 characters'
            });
        }

        // Password validation
        const passwordRegex = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*]).{8,}$/;
        if (!passwordRegex.test(password)) {
            return res.status(400).json({
                success: false,
                errors: [
                    'Password must be at least 8 characters',
                    'Must contain a number',
                    'Must contain uppercase and lowercase letters',
                    'Must contain a special character (!@#$%^&*)'
                ]
            });
        }

        // Check if username already exists
        User.getUserByUsername(username, (err, existingUser) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Database error'
                });
            }

            if (existingUser) {
                return res.status(409).json({
                    success: false,
                    message: 'Username already exists'
                });
            }

            // Hash password
            bcrypt.hash(password, 10, (err, hashedPassword) => {
                if (err) {
                    return res.status(500).json({
                        success: false,
                        message: 'Error hashing password'
                    });
                }

                // Create user with hashed password
                const userData = {
                    username: username,
                    password: hashedPassword
                };

                User.createUser(userData, (err, newUserId) => {
                    if (err) {
                        return res.status(500).json({
                            success: false,
                            message: 'Error creating user'
                        });
                    }

                    // DEFAULT CHALLENGES TO CREATE FOR NEW USERS
                    const defaultChallenges = [
                        { description: "Touch grass IRL - Take a 15-minute walk outside", points: 10, user_id: newUserId },
                        { description: "Stairs over elevator? Respect. - Take the stairs today", points: 20, user_id: newUserId },
                        { description: "Sleep like a boss - Get 7+ hours of sleep", points: 10, user_id: newUserId },
                        { description: "IRL > DMs - Talk to a friend face-to-face", points: 20, user_id: newUserId },
                        { description: "Help a homie - Assist someone without being asked", points: 20, user_id: newUserId },
                        { description: "Digital detox (mini edition) - No phone for 1 hour", points: 10, user_id: newUserId },
                        { description: "Declutter your chaos - Clean your desk or room", points: 10, user_id: newUserId }
                    ];

                    // Insert all default challenges
                    let challengesCreated = 0;
                    let hasError = false;
                    const totalChallenges = defaultChallenges.length;

                    // If no challenges to create, send response immediately
                    if (totalChallenges === 0) {
                        const token = jwt.sign(
                            { user_id: newUserId, username: username },
                            secretKey,
                            { expiresIn: tokenDuration, algorithm: tokenAlgorithm }
                        );

                        return res.status(201).json({
                            success: true,
                            message: 'Account created successfully!',
                            token: token,
                            user: {
                                user_id: newUserId,
                                username: username,
                                points: 0
                            },
                            redirect: '/challenges.html'
                        });
                    }

                    // Create each default challenge
                    defaultChallenges.forEach(challengeData => {
                        Challenge.createChallenge(challengeData, (err, result) => {
                            if (err && !hasError) {
                                hasError = true;
                                console.error('Error creating default challenge:', err);
                                // Continue anyway - user is already created
                            }

                            challengesCreated++;

                            // After all challenges are processed, send response
                            if (challengesCreated === totalChallenges) {
                                // Generate JWT token
                                const token = jwt.sign(
                                    { user_id: newUserId, username: username },
                                    secretKey,
                                    { expiresIn: tokenDuration, algorithm: tokenAlgorithm }
                                );

                                res.status(201).json({
                                    success: true,
                                    message: 'Account created successfully!',
                                    token: token,
                                    user: {
                                        user_id: newUserId,
                                        username: username,
                                        points: 0
                                    },
                                    redirect: '/challenges.html'
                                });
                            }
                        });
                    });
                });
            });
        });
    },

    // Login
    login: (req, res) => {
        const { username, password } = req.body;

        // Validation
        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide username and password'
            });
        }

        // Find user by username
        User.getUserByUsername(username, (err, user) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Database error'
                });
            }

            if (!user) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid username or password'
                });
            }

            // Compare password with hashed password
            bcrypt.compare(password, user.password, (err, isMatch) => {
                if (err) {
                    return res.status(500).json({
                        success: false,
                        message: 'Error checking password'
                    });
                }

                if (!isMatch) {
                    return res.status(401).json({
                        success: false,
                        message: 'Invalid username or password'
                    });
                }

                // Generate JWT token
                const token = jwt.sign(
                    { user_id: user.user_id, username: user.username },
                    secretKey,
                    { expiresIn: tokenDuration, algorithm: tokenAlgorithm }
                );

                res.json({
                    success: true,
                    message: 'Login successful!',
                    token: token,
                    user: {
                        user_id: user.user_id,
                        username: user.username,
                        points: user.points
                    },
                    redirect: '/challenges.html'
                });
            });
        });
    }
};

module.exports = authController;