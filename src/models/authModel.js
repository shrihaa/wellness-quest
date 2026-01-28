const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { SECRET_KEY } = require('../middleware/auth');

const db = require('./databaseConfig'); // Your database connection

const authModel = {
    // Register new user
    register: (username, password, callback) => {
        // Hash password
        bcrypt.hash(password, 10, (err, hashedPassword) => {
            if (err) return callback(err, null);

            const sql = 'INSERT INTO User (username, password, points) VALUES (?, ?, 0)';
            db.query(sql, [username, hashedPassword], (err, result) => {
                if (err) return callback(err, null);
                callback(null, { user_id: result.insertId, username });
            });
        });
    },

    // Login user
    login: (username, password, callback) => {
        const sql = 'SELECT * FROM User WHERE username = ?';
        db.query(sql, [username], (err, results) => {
            if (err) return callback(err, null);
            if (results.length === 0) return callback(new Error('User not found'), null);

            const user = results[0];

            // Compare password
            bcrypt.compare(password, user.password, (err, isMatch) => {
                if (err) return callback(err, null);
                if (!isMatch) return callback(new Error('Wrong password'), null);

                // Create JWT token
                const token = jwt.sign(
                    { user_id: user.user_id, username: user.username },
                    SECRET_KEY,
                    { expiresIn: '1h' }
                );

                callback(null, { token, user_id: user.user_id, username: user.username });
            });
        });
    }
};

module.exports = authModel;