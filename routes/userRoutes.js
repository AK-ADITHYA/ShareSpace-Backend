const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

// --- FIX 1: Destructure 'protect' ---
// Since auth.js uses "exports.protect", we must import it with { protect }
const { protect } = require('../middleware/auth'); 

const admin = require('../middleware/admin'); 
const upload = require('../middleware/upload'); 

// --- FIX 2: Use 'protect' in the routes instead of 'auth' ---

// 1. Update Profile
router.put('/user/profile', protect, upload.single('profileImage'), userController.updateProfile);

// 2. Get Matches
router.get('/user/matches', protect, userController.getMatches);

// 3. Admin: Get All Users
router.get('/admin/users', protect, admin, userController.getAllUsers);

module.exports = router;