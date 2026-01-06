const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Helper to generate token
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '1d' });
};

exports.register = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    // 1. Check if user exists
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ msg: 'User already exists' });

    // 2. Hash Password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 3. Create User
    // FIX: Explicitly set 'name' to 'username'
    // This ensures the "Full Name" profile field is populated with the username.
    user = new User({ 
        username, 
        email, 
        password: hashedPassword,
        name: username 
    });
    
    await user.save();

    // 4. Generate Token
    const token = generateToken(user._id, user.role);

    // 5. Respond
    res.json({ 
        token, 
        user: { 
            id: user._id, 
            username, 
            name: user.name, // Will now return the username
            role: user.role, 
            isProfileComplete: user.isProfileComplete 
        } 
    });
  } catch (err) { 
    console.error(err);
    res.status(500).json({ error: 'Server Error' }); 
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // 1. Find User
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: 'User not found' });

    // 2. Check Password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: 'Invalid credentials' });
    
    // 3. Generate Token
    const token = generateToken(user._id, user.role);
    
    // 4. Construct Safe User Object
    const userPayload = { 
        id: user._id, 
        username: user.username, 
        email: user.email,
        name: user.name, 
        role: user.role, 
        isProfileComplete: user.isProfileComplete, 
        location: user.location,
        isLookingForRoommate: user.isLookingForRoommate,
        hasApartment: user.hasApartment,
        budget: user.budget,
        gender: user.gender,
        smoking: user.smoking,
        cleanliness: user.cleanliness,
        bio: user.bio,
        profileImage: user.profileImage
    };

    res.json({ token, user: userPayload });
  } catch (err) { 
    console.error(err);
    res.status(500).json({ error: 'Server Error' }); 
  }
};

exports.getMe = async (req, res) => {
    try {
        // req.user is set by auth middleware
        const user = await User.findById(req.user.id).select('-password');
        res.json(user);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};