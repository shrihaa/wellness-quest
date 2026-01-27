const express = require('express');
const router = express.Router();

//link controllers to routes
const userController = require('../controllers/userController.js');
const wellnessChallengeController = require('../controllers/wellnessChallengeController.js');
const userCompletionController = require('../controllers/userCompletionController.js');

//defining individual route methods
router.post('/', wellnessChallengeController.createWellnessChallenge, wellnessChallengeController.getChallengeById)
router.get('/', wellnessChallengeController.getAllChallenges)
router.delete('/:id', wellnessChallengeController.checkChallengeExists, wellnessChallengeController.deleteChallengeById)
router.put('/:id', wellnessChallengeController.checkChallengeExists, wellnessChallengeController.checkIfUserIsOwner, wellnessChallengeController.updateChallengeById, wellnessChallengeController.getChallengeById);
router.post('/:id', userController.checkIfUserIdExists, wellnessChallengeController.checkChallengeExists, userCompletionController.createCompletion, wellnessChallengeController.updatePoints, userCompletionController.getCompletion)
router.get('/:id', wellnessChallengeController.checkChallengeExists, userCompletionController.getUsersByChallengeId)


module.exports = router; 
