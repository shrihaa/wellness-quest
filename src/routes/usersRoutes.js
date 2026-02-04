const express = require('express');
const router = express.Router();

//link controller to route
const userController = require('../controllers/userController')

//defining individual route methods
router.post('/', userController.checkUsernameExists, userController.createUsername, userController.getUserById)
router.get('/', userController.getAllUsers)
router.get('/:id', userController.getUserById)
router.put('/:id', userController.checkConflict, userController.updateUserById, userController.getUserById)
router.delete('/:id', userController.deleteUserById);

module.exports = router;