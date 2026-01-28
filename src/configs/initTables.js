const pool = require("../services/db");

const initDatabase = async () => {
  const queries = [
    'DROP TABLE IF EXISTS UserCompletion',
    'DROP TABLE IF EXISTS WellnessChallenge',
    'DROP TABLE IF EXISTS User',

    `CREATE TABLE User (
            user_id INT AUTO_INCREMENT PRIMARY KEY,
            username VARCHAR(255) NOT NULL UNIQUE,
            password VARCHAR(255) NOT NULL,
            points INT DEFAULT 0
        )`,

    `CREATE TABLE WellnessChallenge (
            challenge_id INT AUTO_INCREMENT PRIMARY KEY,
            creator_id INT NOT NULL,
            description TEXT NOT NULL,
            points INT NOT NULL,
            FOREIGN KEY (creator_id) REFERENCES User(user_id)
        )`,

    `CREATE TABLE UserCompletion (
            completion_id INT AUTO_INCREMENT PRIMARY KEY,
            challenge_id INT NOT NULL,
            user_id INT NOT NULL,
            details TEXT,
            FOREIGN KEY (challenge_id) REFERENCES WellnessChallenge(challenge_id) ON DELETE CASCADE,
            FOREIGN KEY (user_id) REFERENCES User(user_id)
        )`,

    // Insert a default user with user_id = 1 for challenges
    `INSERT INTO User (username, password, points) VALUES ('system', 'NoPassword123!', 0)`,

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
            reject(error);
          } else {
            console.log('Query executed:', query.substring(0, 50) + '...');
            resolve(results);
          }
        });
      });
    }
    console.log('All tables created successfully!');
  } catch (error) {
    console.error('Error creating tables:', error);
  } finally {
    process.exit();
  }
};

initDatabase();