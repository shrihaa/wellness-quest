const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend files
app.use(express.static(path.join(__dirname, 'front-end')));

// Import routes - UPDATE THESE NAMES
const userRoutes = require('./back-end/src/routes/usersRoutes');  // Note: usersRoutes (plural)
const challengeRoutes = require('./back-end/src/routes/challengesRoutes');  // Note: challengesRoutes (plural)
const authRoutes = require('./back-end/src/routes/authRoutes');

// Use routes
app.use('/users', userRoutes);
app.use('/challenges', challengeRoutes);
app.use('/', authRoutes);

// Start server
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});