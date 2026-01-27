const pool = require("../services/db");

//drop tables if they depend on each other first
//create tables that others depend on FIRST
const SQLSTATEMENT = `
DROP TABLE IF EXISTS UserCompletion;

DROP TABLE IF EXISTS WellnessChallenge;

DROP TABLE IF EXISTS User;

CREATE TABLE User (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) NOT NULL,
    points INT DEFAULT 0
);

CREATE TABLE WellnessChallenge (
    challenge_id INT AUTO_INCREMENT PRIMARY KEY,
    creator_id INT NOT NULL,
    description TEXT NOT NULL,
    points INT NOT NULL,
    FOREIGN KEY (creator_id) REFERENCES User(user_id)
);

CREATE TABLE UserCompletion (
    completion_id INT AUTO_INCREMENT PRIMARY KEY,
    challenge_id INT NOT NULL,
    user_id INT NOT NULL,
    details TEXT,
    FOREIGN KEY (challenge_id) REFERENCES WellnessChallenge(challenge_id),
    FOREIGN KEY (user_id) REFERENCES User(user_id)
);

INSERT INTO User (username, points) VALUES
('Alice', 0),
('Bob', 0),
('Charlie', 0),
('Diana', 0),
('Eve', 0);

INSERT INTO WellnessChallenge (creator_id, description, points) VALUES
(1, 'Sleep like a boss - Get 7+ hours of sleep', 10),
(1, 'Stairs over elevator? Respect. - Take the stairs today', 20),
(2, 'Digital detox (mini edition) - No phone for 1 hour', 10),
(2, 'Touch grass IRL - Take a 15-minute walk outside', 10),
(2, 'IRL > DMs - Talk to a friend face-to-face', 20),
(3, 'Declutter your chaos - Clean your desk or room', 10),
(3, 'Help a homie - Assist someone without being asked', 20);

INSERT INTO UserCompletion (challenge_id, user_id, details) VALUES
(1, 5, 'Slept for 8 hours last night!'),
(2, 4, 'Took the stairs to the 5th floor.'),
(3, 3, 'No phone for an hour while studying'),
(2, 2, 'Chose stairs over elevator at work'),
(5, 1, 'Had lunch with a friend at the cafe'),
(6, 2, 'Helped a colleague with their project'),
(4, 4, 'Went for a 20-minute walk in the park'),
(7, 5, 'Cleaned my room and organised my desk');
`;

pool.query(SQLSTATEMENT, (error, results, fields) => {
  if (error) {
    console.error("Error creating tables:", error);
  } else {
    console.log("Tables created successfully:", results);
  }
  process.exit();
});