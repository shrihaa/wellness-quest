# Starter Repository for Assignment
You are required to build your folder structures for your project.
# Wellness Challenge Web Application - CA2

## 📌 Project Information
- **Student ID**: P2518312
- **Class**: DAAA/FT/1B/06
- **Assignment**: CA2 - Backend Web Development
- **Semester**: 2025/2026 Semester 2

## 📝 Project Description
A gamified wellness challenge web application that helps users build healthy habits through point-based rewards, leveling systems, achievement badges, and streak tracking. Users can create, complete, and review wellness challenges while tracking their progress through an interactive dashboard.

## ✨ Key Features

### 1. Authentication System
- User registration with bcrypt password hashing
- JWT-based authentication
- Secure session management
- Protected routes

### 2. Wellness Challenge Management
- Create custom wellness challenges
- Browse all available challenges
- Complete challenges to earn points
- Track completion history
- View created challenges

### 3. Gamification System
- **Characters**: Unlock & Upgrade characters using points earned
- **Streaks**: Track consecutive days of challenge completion
- Real-time progress tracking

### 4. Interactive Dashboard
- User statistics (points, completions)
- Streak counter
- Recent challenges overview

## 🛠️ Technology Stack

### Backend
- Node.js
- Express.js
- MySQL Database
- JWT (jsonwebtoken)
- Bcrypt for password hashing

### Frontend
- HTML5
- CSS (Custom styling)
- JavaScript
- Fetch API for HTTP requests

## 📦 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- npm

### Step 1: Clone Repository
```bash
git clone [your-github-repo-url]
cd BED-CA2-PYYYYYY-CLASS
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Database Setup
1. Create MySQL database:
```sql
CREATE DATABASE wellness_challenge;
USE wellness_challenge;
```

2. Run the SQL scripts to create tables:
```bash
# Import your CA1 tables first
# Then add the new tables
```

3. (Optional) Import sample data for testing

### Step 4: Configure Environment
Create a `.env` file in the root directory:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=wellness_challenge
JWT_SECRET=your_secret_key_here
PORT=3000
```

### Step 5: Start the Server
```bash
npm start
```

The server will run on `http://localhost:3000`

### Step 6: Access the Application
Open your browser and navigate to:
```
http://localhost:3000/index.html
```
or if using a separate frontend server, open `public/index.html` directly.

## 📁 Project Structure
```
BED-CA2-P2518312-SHRIHAA/
├── node_modules/
├── public/
│   ├── animations/
│   ├── css/
│   │   ├── challenges.css
│   │   ├── characters.css
│   │   ├── index.css
│   │   ├── popup.css
│   │   ├── profile.css
│   │   └── streak-banner.css
│   ├── imgs/
│   ├── js/
│   │   ├── characterAPI.js
│   │   ├── completeChallenge.js
│   │   ├── createChallenge.js
│   │   ├── deleteChallenge.js
│   │   ├── fetchUserStreak.js
│   │   ├── getAllChallenges.js
│   │   ├── getCompletedChallenges.js
│   │   ├── getUserPoints.js
│   │   ├── popup.js
│   │   └── submitCompletion.js
│   ├── challenges.html
│   ├── characters.html
│   ├── index.html
│   ├── onboarding.html
│   ├── profile.html
│   └── signup.html
├── src/
│   ├── configs/
│   │   ├── createSchema.js
│   │   └── initTables.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── characterController.js
│   │   ├── userCompletionController.js
│   │   ├── userController.js
│   │   ├── userStreakController.js
│   │   └── wellnessChallengeController.js
│   ├── models/
│   │   ├── authModel.js
│   │   ├── characterModel.js
│   │   ├── userCharacterModel.js
│   │   ├── userCompletionModel.js
│   │   ├── userModel.js
│   │   ├── userStreakModel.js
│   │   └── wellnessChallengeModel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── challengesRoutes.js
│   │   ├── characterRoutes.js
│   │   ├── mainRoutes.js
│   │   └── usersRoutes.js
│   └── services/
│       └── db.js
├── .env
├── .gitignore
├── app.js
├── index.js
├── package-lock.json
├── package.json
└── README.md
```

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login

### Users
- `GET /api/users/:id` - Get user details
- `GET /api/users/:id/streak` - Get user streak data
- `GET /api/users/leaderboard` - Get top users
- `GET /api/users/:id/completions` - Get user completions

### Challenges
- `GET /api/challenges` - Get all challenges
- `POST /api/challenges` - Create new challenge
- `DELETE /api/challenges/:id` - Delete challenge
- `PUT /api/challenges/:id` - Update challenge
- `POST /api/challenges/:id/complete` - Complete a challenge

### Characters
- `GET /api/users/:userId` - Get users' characters
- `POST /api/users/unlock` - Unlock characters
- `POST /api/users/upgrade` - Upgrade characters

## 🎮 Usage Guide

### For New Users
1. Register an account on the homepage
2. Login with your credentials
3. Browse available challenges
4. Complete challenges to earn points
5. Redeem characters using points
6. Main a streak
7. Compete with others in the leaderboard

### Creating Challenges
1. Navigate to "Challenges" page
2. Click "Create Challenge" button
3. Enter description and points reward
4. Submit to make it create a challenge

### Completing Challenges
1. Find a challenge you want to complete
2. Click "Complete" button
3. Optionally add completion details & click submit
4. Points are automatically awarded

### Unlocking & Upgrading Characters
1. Navigate to characters page
2. Click "Unlock" button
3. Submit confirmation
4. Points are automatically deducted
5. Click "Upgrade" button
4. Submit confirmation
5. Points are automatically deducted

### Test Account
```
Username: system
Password: NoPassword123!
```

## 📹 Video Demo
- Unregistered users: https://youtu.be/Ghtsc7bN4ao
- Login users: https://youtu.be/gYmNk51Zyfs
- Complex feature: https://youtu.be/nPhn3QciWF4 

## 📚 References
- JWT Authentication: https://jwt.io/
- Bcrypt Documentation: https://www.npmjs.com/package/bcrypt
- MDN Web Docs: https://developer.mozilla.org/
- Express.js Guide: https://expressjs.com/

## 👤 Author
**[Your Name]**
- Student ID: P2518312
- Email: rsshriha.25@ichat.sp.edu.sg
- GitHub: shrihaa