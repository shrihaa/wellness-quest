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
- `GET /api/users/:id/level` - Get user level information
- `GET /api/users/:id/badges` - Get user badges
- `GET /api/users/:id/streak` - Get user streak data
- `GET /api/users/:id/completions` - Get user completions

### Challenges
- `GET /api/challenges` - Get all challenges
- `POST /api/challenges` - Create new challenge
- `DELETE /api/challenges/:id` - Delete challenge
- `PUT /api/challenges/:id` - Update challenge
- `POST /api/challenges/:id/complete` - Complete a challenge

### Reviews
- `GET /api/challenges/:id/reviews` - Get all reviews for challenge
- `POST /api/challenges/:id/reviews` - Create review
- `PUT /api/reviews/:id` - Update review
- `DELETE /api/reviews/:id` - Delete review

## 🎮 Usage Guide

### For New Users
1. Register an account on the homepage
2. Login with your credentials
3. Browse available challenges
4. Complete challenges to earn points
5. Track your progress on the dashboard

### Creating Challenges
1. Navigate to "Challenges" page
2. Click "Create Challenge" button
3. Enter description and points reward
4. Submit to make it available to all users

### Completing Challenges
1. Find a challenge you want to complete
2. Click "Complete" button
3. Optionally add completion details
4. Points are automatically awarded

### Writing Reviews
1. Go to challenge details page
2. Select star rating (1-5 stars)
3. Write your review comment
4. Submit review
5. Edit or delete your own reviews anytime

## 🎯 Gamification System Explained

### Levels
Users progress through levels based on points:
- **Beginner**: 0-99 points
- **Intermediate**: 100-299 points
- **Expert**: 300-599 points
- **Master**: 600+ points

### Badges
Earned for completing specific achievements:
- First Challenge Badge
- Sleep Master (5 sleep challenges)
- Social Butterfly (10 social challenges)
- Consistency King (30-day streak)

### Streaks
- Track consecutive days of completing at least one challenge
- Current streak and longest streak displayed
- Encourages daily engagement

## 🧪 Testing

### Manual Testing
1. Test user registration and login
2. Create and complete challenges
3. Test review CRUD operations
4. Verify gamification updates (levels, badges, streaks)
5. Test error handling

### Test Accounts
```
Username: testuser1
Password: test123

Username: testuser2
Password: test456
```

## 🐛 Known Issues & Limitations
- Streak calculation requires server-side cron job for production
- Badge awarding is manual (could be automated with triggers)
- No password reset functionality
- No profile picture upload

## 🚀 Future Enhancements
- Social features (follow users, share challenges)
- Leaderboard system
- Challenge categories and filtering
- Mobile app version
- Email notifications
- Password reset via email

## 📹 Video Demo
[YouTube Link - Unlisted Video]
- Demonstrates all core features
- Shows gamification in action
- Reviews system walkthrough

## 📚 References
- JWT Authentication: https://jwt.io/
- Bcrypt Documentation: https://www.npmjs.com/package/bcrypt
- MDN Web Docs: https://developer.mozilla.org/
- Express.js Guide: https://expressjs.com/

## 👤 Author
**[Your Name]**
- Student ID: PYYYYYY
- Email: [your.email@domain.com]
- GitHub: [your-github-username]

## 📄 License
This project is for educational purposes as part of the Backend Web Development module.

---

## 🎓 Academic Integrity Declaration
I declare that this assignment is my own work and that all sources used have been acknowledged. I have not copied from any other student's work or allowed others to copy my work.

**Date**: [Submission Date]  
**Signature**: [Your Name]