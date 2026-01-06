const express = require('express');
const router = express.Router();
const { register, login, getMe } = require('../controllers/authController'); 
const { protect } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);

// Now 'getMe' exists in the controller, so this works
router.get('/me', protect, getMe);

module.exports = router;