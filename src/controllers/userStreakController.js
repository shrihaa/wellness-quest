const userStreakModel = require('../models/userStreakModel');

// Helper function to get today's date in YYYY-MM-DD format
const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

// Helper function to get yesterday's date
const getYesterdayDate = () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const year = yesterday.getFullYear();
    const month = String(yesterday.getMonth() + 1).padStart(2, '0');
    const day = String(yesterday.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

// Helper to normalize date to YYYY-MM-DD format
const normalizeDate = (date) => {
    if (!date) return null;

    // If it's already a string in YYYY-MM-DD format
    if (typeof date === 'string' && date.match(/^\d{4}-\d{2}-\d{2}$/)) {
        return date;
    }

    // If it's a Date object or string, convert it
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

// Update streak when a challenge is completed
module.exports.updateStreakOnCompletion = (req, res, next) => {
    const userId = res.locals.user_id;
    const todayDate = getTodayDate();

    console.log("=== STREAK UPDATE START ===");
    console.log("User ID:", userId);
    console.log("Today's date:", todayDate);

    // Get current streak data
    userStreakModel.getUserStreak({ user_id: userId }, (error, results) => {
        if (error) {
            console.error("Error getting streak:", error);
            // Continue to next middleware even if streak fails
            return next();
        }

        let current_streak = 0;
        let longest_streak = 0;
        let last_completed_date = null;

        // If user has streak data
        if (results && results.length > 0) {
            const streakData = results[0];
            current_streak = streakData.current_streak || 0;
            longest_streak = streakData.longest_streak || 0;
            last_completed_date = streakData.last_completed_date;

            console.log("Raw streak data from DB:", streakData);
            console.log("Raw last_completed_date:", last_completed_date);
            console.log("Type of last_completed_date:", typeof last_completed_date);
        } else {
            console.log("No existing streak data found");
        }

        // Normalize the last completed date
        const lastCompletedStr = normalizeDate(last_completed_date);

        console.log("Last completed date (normalized):", lastCompletedStr);
        console.log("Today's date:", todayDate);
        console.log("Are they equal?", lastCompletedStr === todayDate);

        const yesterdayDate = getYesterdayDate();

        // CRITICAL: Only update streak if this is the first completion today
        if (lastCompletedStr === todayDate) {
            // Already completed a challenge today - don't update streak
            console.log("✓✓✓ Already completed challenge today - streak NOT updated ✓✓✓");
            console.log("Current streak remains:", current_streak);
            res.locals.current_streak = current_streak;
            res.locals.longest_streak = longest_streak;
            console.log("=== STREAK UPDATE END (no change) ===\n");
            return next();
        }

        console.log(">>> First completion today - updating streak <<<");

        // Logic: Update streak based on last completion date
        if (lastCompletedStr === yesterdayDate) {
            // Last completed yesterday - increment streak
            current_streak += 1;
            console.log("Continuing streak from yesterday, new streak:", current_streak);
        } else {
            // Last completed before yesterday or never - reset to 1
            current_streak = 1;
            console.log("Starting new streak:", current_streak);
        }

        // Update longest streak if current exceeds it
        if (current_streak > longest_streak) {
            longest_streak = current_streak;
            console.log("New longest streak:", longest_streak);
        }

        // Upsert the streak data
        const streakData = {
            user_id: userId,
            current_streak: current_streak,
            longest_streak: longest_streak,
            last_completed_date: todayDate
        };

        console.log("Saving streak data:", streakData);

        userStreakModel.upsertUserStreak(streakData, (error, results) => {
            if (error) {
                console.error("Error updating streak:", error);
            } else {
                console.log("✓ Streak updated successfully");
                // Add streak data to response locals
                res.locals.current_streak = current_streak;
                res.locals.longest_streak = longest_streak;
            }
            console.log("=== STREAK UPDATE END ===\n");
            // Continue to next middleware
            next();
        });
    });
};

// Check and reset streak on login if needed
module.exports.checkStreakOnLogin = (req, res, next) => {
    const userId = res.locals.userId;

    if (!userId) {
        return next();
    }

    const todayDate = getTodayDate();
    const yesterdayDate = getYesterdayDate();

    // Get current streak data
    userStreakModel.getUserStreak({ user_id: userId }, (error, results) => {
        if (error) {
            console.error("Error checking streak on login:", error);
            return next();
        }

        // If user has no streak data, create it
        if (!results || results.length === 0) {
            userStreakModel.createUserStreak({ user_id: userId }, (error) => {
                if (error) {
                    console.error("Error creating streak:", error);
                }
                next();
            });
            return;
        }

        const streakData = results[0];
        const last_completed_date = streakData.last_completed_date;

        if (!last_completed_date) {
            return next();
        }

        // Normalize date
        const lastCompletedStr = normalizeDate(last_completed_date);

        // If last completion was before yesterday, reset current streak
        if (lastCompletedStr < yesterdayDate) {
            const updateData = {
                user_id: userId,
                current_streak: 0,
                longest_streak: streakData.longest_streak,
                last_completed_date: lastCompletedStr
            };

            userStreakModel.updateUserStreak(updateData, (error) => {
                if (error) {
                    console.error("Error resetting streak:", error);
                }
                next();
            });
        } else {
            next();
        }
    });
};

// Get streak data for a user
module.exports.getUserStreak = (req, res) => {
    const userId = req.params.id;

    userStreakModel.getUserStreak({ user_id: userId }, (error, results) => {
        if (error) {
            console.error("Error getting streak:", error);
            return res.status(500).json({ message: "Internal Server Error" });
        }

        if (!results || results.length === 0) {
            // Return default streak data if none exists
            return res.status(200).json({
                user_id: userId,
                current_streak: 0,
                longest_streak: 0,
                last_completed_date: null
            });
        }

        return res.status(200).json(results[0]);
    });
};

module.exports = {
    updateStreakOnCompletion: module.exports.updateStreakOnCompletion,
    checkStreakOnLogin: module.exports.checkStreakOnLogin,
    getUserStreak: module.exports.getUserStreak
};