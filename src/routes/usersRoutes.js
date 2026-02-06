const express = require('express');
const router = express.Router();

//link controller to route
const userController = require('../controllers/userController');
const streakController = require('../controllers/userStreakController');

//defining individual route methods
router.post('/', userController.checkUsernameExists, userController.createUsername, userController.getUserById);
router.get('/', userController.getAllUsers);
router.get('/leaderboard', userController.getTopUsers);
router.get('/:id/completions/latest', userController.getLatestCompletions); 
router.get('/:id/completions', userController.getUserCompletions);
router.get('/:id', userController.getUserById);
router.get('/:id/streak', streakController.getUserStreak);
router.put('/:id', userController.checkConflict, userController.updateUserById, userController.getUserById);
router.delete('/:id', userController.deleteUserById);
router.get('/:id/rank', userController.getUserRank);

module.exports = router;