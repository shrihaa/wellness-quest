const express = require('express');
const router = express.Router();
const challengeController = require('../controllers/wellnessChallengeController');
const userCompletionController = require('../controllers/userCompletionController');
const streakController = require('../controllers/userStreakController');

// Challenge routes 
router.post('/',
    challengeController.createWellnessChallenge,
    challengeController.getChallengeById
);

router.get('/',
    challengeController.getAllChallenges
);

router.delete('/:id',
    challengeController.checkChallengeExists,
    challengeController.deleteChallengeById
);

router.put('/:id',
    challengeController.checkIfUserIsOwner,
    challengeController.updateChallengeById,
    challengeController.getChallengeById
);

//Include streak update
router.post('/:id/complete',
    userCompletionController.createCompletion,
    userCompletionController.addPointsToUser,
    streakController.updateStreakOnCompletion,
    userCompletionController.getCompletion
);

router.get('/:id/completions',
    userCompletionController.getUsersByChallengeId
);

router.delete('/wellness-challenges/:id', challengeController.deleteChallenge);

module.exports = router;