const express = require('express');
const router = express.Router();

//link other routes to main routes
const challengesRoutes = require('./challengesRoutes.js');
const usersRoutes = require('./usersRoutes.js');

//defining route methods
router.use("/challenges", challengesRoutes);
router.use("/users", usersRoutes);


module.exports = router;