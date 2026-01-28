const express = require('express');
const router = express.Router();
const challengeController = require('../controllers/wellnessChallengeController');
const userCompletionController = require('../controllers/userCompletionController');
/*
// Challenge routes
router.post('/', challengeController.createChallenge, challengeController.getChallenge);
router.get('/', challengeController.getChallenges);
router.delete('/:id', challengeController.deleteChallenge);
router.put('/:id', challengeController.putChallenge);

// Completion routes - ADD THIS
router.post('/:id/complete',
    userCompletionController.createCompletion,
    userCompletionController.addPointsToUser,
    userCompletionController.getCompletion
);

router.get('/:id/completions', userCompletionController.getUsersByChallengeId);
*/
module.exports = router;