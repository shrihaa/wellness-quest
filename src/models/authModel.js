const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./../services/db');

const SECRET_KEY = process.env.SECRET_KEY || 'your_temporary_secret_key';

const authModel = {
    // Register new user
    register: (data, callback) => {
        const { username, password } = data;
        const saltRounds = 10;

        bcrypt.hash(password, saltRounds, (err, hashedPassword) => {
            if (err) return callback(err, null);

            const sql = 'INSERT INTO User (username, password, points) VALUES (?, ?, 0)';
            db.query(sql, [username, hashedPassword], (err, result) => {
                if (err) return callback(err, null);
                // Return the new ID so the controller can use it for characters
                callback(null, { user_id: result.insertId, username });
            });
        });
    },

    // Login user
    login: (data, callback) => {
        const { username, password } = data;
        const sql = 'SELECT * FROM User WHERE username = ?';

        db.query(sql, [username], (err, results) => {
            if (err) return callback(err, null);
            if (results.length === 0) return callback(null, null); // User not found

            const user = results[0];

            bcrypt.compare(password, user.password, (err, isMatch) => {
                if (err) return callback(err, null);
                if (!isMatch) return callback(null, false); // Wrong password

                const token = jwt.sign(
                    { user_id: user.user_id, username: user.username },
                    SECRET_KEY,
                    { expiresIn: '1h' }
                );

                callback(null, {
                    token,
                    user_id: user.user_id,
                    username: user.username,
                    points: user.points
                });
            });
        });
    }
};

module.exports = authModel;