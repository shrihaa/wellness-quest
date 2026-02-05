const characterModel = require('../models/characterModel');
const userCharacterModel = require('../models/userCharacterModel');
const pool = require('../services/db'); // Needed for point deduction

// 1. GET ALL CHARACTERS (Library + Ownership Status)
module.exports.getUserCharacters = (req, res) => {
    const userId = req.params.userId;
    const sql = `
        SELECT c.*, IF(uc.user_id IS NULL, 0, 1) AS owned, uc.character_level
        FROM \`Character\` c
        LEFT JOIN UserCharacter uc ON c.character_id = uc.character_id AND uc.user_id = ?
        ORDER BY c.points_needed ASC`;

    pool.query(sql, [userId], (err, results) => {
        if (err) return res.status(500).json({ message: err.message });
        res.status(200).json(results);
    });
};

// 2. UNLOCK CHARACTER
module.exports.unlockCharacter = (req, res) => {
    const { user_id, character_id } = req.body;

    // A. Check if user already owns it
    userCharacterModel.checkOwnership({ user_id, character_id }, (err, ownedResults) => {
        if (ownedResults.length > 0) return res.status(400).json({ success: false, message: "Already owned!" });

        // B. Get character cost and user points
        const checkPointsQuery = `
            SELECT c.points_needed, u.points 
            FROM \`Character\` c, User u 
            WHERE c.character_id = ? AND u.user_id = ?`;

        pool.query(checkPointsQuery, [character_id, user_id], (err, results) => {
            if (err || results.length === 0) return res.status(404).json({ success: false, message: "Data not found" });

            const { points_needed, points } = results[0];

            if (points < points_needed) return res.status(400).json({ success: false, message: "Not enough points!" });

            // C. Transaction: Deduct points and Grant character
            pool.query('UPDATE User SET points = points - ? WHERE user_id = ?', [points_needed, user_id], (err) => {
                if (err) return res.status(500).json({ success: false, message: "Deduction failed" });

                userCharacterModel.unlockForUser({ user_id, character_id }, (err) => {
                    if (err) return res.status(500).json({ success: false, message: "Unlock failed" });
                    res.status(200).json({
                        success: true,
                        message: "Character unlocked successfully!",
                        points_deducted: points_needed
                    });
                });
            });
        });
    });
};

// 3. UPGRADE CHARACTER
module.exports.upgradeCharacter = (req, res) => {
    const { user_id, character_id } = req.body;
    const COST_TO_UPGRADE = 50;

    // Check points and current level
    const sql = `
        SELECT u.points, uc.character_level 
        FROM User u JOIN UserCharacter uc ON u.user_id = uc.user_id 
        WHERE u.user_id = ? AND uc.character_id = ?`;

    pool.query(sql, [user_id, character_id], (err, results) => {
        if (results.length === 0) return res.status(404).json({ success: false, message: "Character not found" });

        const { points, character_level } = results[0];
        if (character_level >= 3) return res.status(400).json({ success: false, message: "Max level reached!" });
        if (points < COST_TO_UPGRADE) return res.status(400).json({ success: false, message: "Need 50 points!" });

        // Deduct points and increment level
        pool.query('UPDATE User SET points = points - ? WHERE user_id = ?', [COST_TO_UPGRADE, user_id], () => {
            userCharacterModel.upgradeLevel({ user_id, character_id }, () => {
                res.status(200).json({
                    success: true,
                    message: "Upgraded successfully!",
                    points_deducted: COST_TO_UPGRADE
                });
            });
        });
    });
};