const userStreakModel = require('../models/userStreakModel');

// Helper function to get today's date in YYYY-MM-DD format
const getTodayDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
};

// Helper function to get yesterday's date
const getYesterdayDate = () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return yesterday.toISOString().split('T')[0];
};

// Update streak when a challenge is completed
module.exports.updateStreakOnCompletion = (req, res, next) => {
    const userId = res.locals.user_id;
    const todayDate = getTodayDate();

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
        }

        // Convert last_completed_date to string if it exists
        const lastCompletedStr = last_completed_date
            ? (last_completed_date instanceof Date
                ? last_completed_date.toISOString().split('T')[0]
                : String(last_completed_date).split(' ')[0])
            : null;

        const yesterdayDate = getYesterdayDate();

        // Logic: Update streak based on last completion date
        if (lastCompletedStr === yesterdayDate) {
            // Last completed yesterday - increment streak
            current_streak += 1;
        } else if (lastCompletedStr !== todayDate) {
            // Last completed before yesterday or never - reset to 1
            current_streak = 1;
        }
        // If lastCompletedStr === todayDate, don't update streak (already completed today)

        // Update longest streak if current exceeds it
        if (current_streak > longest_streak) {
            longest_streak = current_streak;
        }

        // Upsert the streak data
        const streakData = {
            user_id: userId,
            current_streak: current_streak,
            longest_streak: longest_streak,
            last_completed_date: todayDate
        };

        userStreakModel.upsertUserStreak(streakData, (error, results) => {
            if (error) {
                console.error("Error updating streak:", error);
            } else {
                console.log("Streak updated successfully");
                // Add streak data to response locals
                res.locals.current_streak = current_streak;
                res.locals.longest_streak = longest_streak;
            }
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

        // Convert date to string
        const lastCompletedStr = last_completed_date instanceof Date
            ? last_completed_date.toISOString().split('T')[0]
            : String(last_completed_date).split(' ')[0];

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