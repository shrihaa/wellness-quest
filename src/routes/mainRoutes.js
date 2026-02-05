const express = require('express');
const router = express.Router();

// link other routes to main routes
const challengesRoutes = require('./challengesRoutes.js');
const usersRoutes = require('./usersRoutes.js');
const authRoutes = require('./authRoutes.js');
const characterRoutes = require('./characterRoutes.js'); 

// defining route methods
router.use("/challenges", challengesRoutes);
router.use("/users", usersRoutes);
router.use("/auth", authRoutes);
router.use("/characters", characterRoutes);

module.exports = router;