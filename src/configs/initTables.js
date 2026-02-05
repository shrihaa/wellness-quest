const pool = require("../services/db");

const initDatabase = async () => {
  const queries = [
    // 1. Disable foreign key checks to allow dropping tables with dependencies
    'SET FOREIGN_KEY_CHECKS = 0',

    // 2. Drop tables (Added 'review' here since your error mentioned it)
    'DROP TABLE IF EXISTS UserCompletion',
    'DROP TABLE IF EXISTS UserStreak',
    'DROP TABLE IF EXISTS UserCharacter',
    'DROP TABLE IF EXISTS WellnessChallenge',
    'DROP TABLE IF EXISTS review',
    'DROP TABLE IF EXISTS `Character`',
    'DROP TABLE IF EXISTS User',

    // 3. Re-enable foreign key checks before creating
    'SET FOREIGN_KEY_CHECKS = 1',

    // Create User table
    `CREATE TABLE User (
            user_id INT AUTO_INCREMENT PRIMARY KEY,
            username VARCHAR(255) NOT NULL UNIQUE,
            password VARCHAR(255) NOT NULL,
            points INT DEFAULT 0
        )`,

    // Create Character table (Using backticks because CHARACTER is a reserved word)
    `CREATE TABLE \`Character\` (
            character_id INT AUTO_INCREMENT PRIMARY KEY,
            character_name VARCHAR(100) NOT NULL UNIQUE,
            points_needed INT NOT NULL DEFAULT 0,
            image_name VARCHAR(100) NOT NULL
        )`,

    // Create UserCharacter table
    `CREATE TABLE UserCharacter (
            user_character_id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            character_id INT NOT NULL,
            character_level INT NOT NULL DEFAULT 1,
            FOREIGN KEY (user_id) REFERENCES User(user_id) ON DELETE CASCADE,
            FOREIGN KEY (character_id) REFERENCES \`Character\`(character_id) ON DELETE CASCADE,
            UNIQUE KEY unique_user_character (user_id, character_id)
        )`,

    // Create WellnessChallenge table
    `CREATE TABLE WellnessChallenge (
            challenge_id INT AUTO_INCREMENT PRIMARY KEY,
            creator_id INT NOT NULL,
            description TEXT NOT NULL,
            points INT NOT NULL,
            FOREIGN KEY (creator_id) REFERENCES User(user_id) ON DELETE CASCADE
        )`,

    // Create UserCompletion table
    `CREATE TABLE UserCompletion (
            completion_id INT AUTO_INCREMENT PRIMARY KEY,
            challenge_id INT NOT NULL,
            user_id INT NOT NULL,
            details TEXT,
            completion_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (challenge_id) REFERENCES WellnessChallenge(challenge_id) ON DELETE CASCADE,
            FOREIGN KEY (user_id) REFERENCES User(user_id) ON DELETE CASCADE
        )`,

    // Create UserStreak table
    `CREATE TABLE UserStreak (
            user_id INT PRIMARY KEY,
            current_streak INT DEFAULT 0,
            longest_streak INT DEFAULT 0,
            last_completed_date DATE,
            FOREIGN KEY (user_id) REFERENCES User(user_id) ON DELETE CASCADE
        )`,

    // Insert default system user
    `INSERT INTO User (username, password, points) VALUES ('system', 'NoPassword123!', 0)`,

    // Insert all characters
    `INSERT INTO \`Character\` (character_name, points_needed, image_name) VALUES
        ('SORCERER', 50, 'sorcerer'),
        ('KNIGHT', 200, 'knight'),
        ('ZOOMER', 400, 'zoomer'),
        ('MAGE', 500, 'mage'),
        ('WIZARD', 750, 'wizard'),
        ('BARD', 1000, 'bard'),
        ('STORY TELLER', 1500, 'storyteller')`,

    // Insert default challenges
    `INSERT INTO WellnessChallenge (creator_id, description, points) VALUES
        (1, 'Sleep like a boss - Get 7+ hours of sleep', 10),
        (1, 'Stairs over elevator? Respect. - Take the stairs today', 20),
        (1, 'Digital detox (mini edition) - No phone for 1 hour', 10),
        (1, 'Touch grass IRL - Take a 15-minute walk outside', 10),
        (1, 'IRL > DMs - Talk to a friend face-to-face', 20),
        (1, 'Declutter your chaos - Clean your desk or room', 10),
        (1, 'Help a homie - Assist someone without being asked', 20)`
  ];

  try {
    for (const query of queries) {
      await new Promise((resolve, reject) => {
        pool.query(query, (error, results) => {
          if (error) {
            // If the query fails, we print it to see which one caused the issue
            console.error('Failed Query:', query);
            reject(error);
          } else {
            console.log('Query executed successfully.');
            resolve(results);
          }
        });
      });
    }
    console.log('\n--- Database initialized successfully! ---');
  } catch (error) {
    console.error('Error during database initialization:', error);
  } finally {
    process.exit();
  }
};

initDatabase();