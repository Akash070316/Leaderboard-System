import express from 'express';
import cors from 'cors';
import fs from 'fs/promises';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import mongoose from 'mongoose';

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Data file paths
const USERS_FILE = './server/data/users.json';
const HISTORY_FILE = './server/data/history.json';

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI )
  .then(async () => {
    console.log('Connected to MongoDB Atlas');

// Initialize data files
async function initializeData() {
  try {
    // Create data directory if it doesn't exist
    await fs.mkdir('./server/data', { recursive: true });
    
    // Initialize users file with default users
    try {
      await fs.access(USERS_FILE);
    } catch {
      const defaultUsers = [
        { id: uuidv4(), name: 'Rahul', totalPoints: 0, rank: 1 },
        { id: uuidv4(), name: 'Kamal', totalPoints: 0, rank: 2 },
        { id: uuidv4(), name: 'Sanak', totalPoints: 0, rank: 3 },
        { id: uuidv4(), name: 'Priya', totalPoints: 0, rank: 4 },
        { id: uuidv4(), name: 'Amit', totalPoints: 0, rank: 5 },
        { id: uuidv4(), name: 'Sneha', totalPoints: 0, rank: 6 },
        { id: uuidv4(), name: 'Raj', totalPoints: 0, rank: 7 },
        { id: uuidv4(), name: 'Neha', totalPoints: 0, rank: 8 },
        { id: uuidv4(), name: 'Vikash', totalPoints: 0, rank: 9 },
        { id: uuidv4(), name: 'Anita', totalPoints: 0, rank: 10 }
      ];
      await fs.writeFile(USERS_FILE, JSON.stringify(defaultUsers, null, 2));
    }
    
    // Initialize history file
    try {
      await fs.access(HISTORY_FILE);
    } catch {
      await fs.writeFile(HISTORY_FILE, JSON.stringify([], null, 2));
    }
  } catch (error) {
    console.error('Error initializing data:', error);
  }
}

// Helper functions
async function readUsers() {
  try {
    const data = await fs.readFile(USERS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading users:', error);
    return [];
  }
}

async function writeUsers(users) {
  try {
    await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2));
  } catch (error) {
    console.error('Error writing users:', error);
  }
}

async function readHistory() {
  try {
    const data = await fs.readFile(HISTORY_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading history:', error);
    return [];
  }
}

async function writeHistory(history) {
  try {
    await fs.writeFile(HISTORY_FILE, JSON.stringify(history, null, 2));
  } catch (error) {
    console.error('Error writing history:', error);
  }
}

function calculateRankings(users) {
  // Sort users by total points in descending order
  const sortedUsers = [...users].sort((a, b) => b.totalPoints - a.totalPoints);
  
  // Assign ranks
  return sortedUsers.map((user, index) => ({
    ...user,
    rank: index + 1
  }));
}

// Routes

// Get all users with rankings
app.get('/api/users', async (req, res) => {
  try {
    const users = await readUsers();
    const rankedUsers = calculateRankings(users);
    await writeUsers(rankedUsers);
    res.json(rankedUsers);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Add a new user
app.post('/api/users', async (req, res) => {
  try {
    const { name } = req.body;
    
    if (!name || typeof name !== 'string' || name.trim() === '') {
      return res.status(400).json({ error: 'Valid name is required' });
    }
    
    const users = await readUsers();
    
    // Check if user already exists
    const existingUser = users.find(user => user.name.toLowerCase() === name.trim().toLowerCase());
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }
    
    const newUser = {
      id: uuidv4(),
      name: name.trim(),
      totalPoints: 0,
      rank: users.length + 1
    };
    
    users.push(newUser);
    const rankedUsers = calculateRankings(users);
    await writeUsers(rankedUsers);
    
    res.status(201).json(newUser);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add user' });
  }
});

// Claim points for a user
app.post('/api/claim-points', async (req, res) => {
  try {
    const { userId } = req.body;
    
    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }
    
    const users = await readUsers();
    const userIndex = users.findIndex(user => user.id === userId);
    
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Generate random points between 1 and 10
    const pointsEarned = Math.floor(Math.random() * 10) + 1;
    
    // Update user's total points
    users[userIndex].totalPoints += pointsEarned;
    
    // Calculate new rankings
    const rankedUsers = calculateRankings(users);
    await writeUsers(rankedUsers);
    
    // Add to history
    const history = await readHistory();
    const historyEntry = {
      id: uuidv4(),
      userId: userId,
      userName: users[userIndex].name,
      pointsEarned: pointsEarned,
      timestamp: new Date().toISOString()
    };
    
    history.unshift(historyEntry); // Add to beginning
    await writeHistory(history);
    
    res.json({
      user: rankedUsers.find(user => user.id === userId),
      pointsEarned: pointsEarned,
      newRank: rankedUsers.find(user => user.id === userId).rank
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to claim points' });
  }
});

// Get points history
app.get('/api/history', async (req, res) => {
  try {
    const history = await readHistory();
    res.json(history);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch history' });
  }
});

// Get leaderboard (ranked users)
app.get('/api/leaderboard', async (req, res) => {
  try {
    const users = await readUsers();
    const rankedUsers = calculateRankings(users);
    await writeUsers(rankedUsers);
    res.json(rankedUsers);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

// Initialize data and start server
initializeData().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});