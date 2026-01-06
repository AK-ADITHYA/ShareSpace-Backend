const User = require('../models/User');
const bcrypt = require('bcryptjs'); 

exports.updateProfile = async (req, res) => {
  try {
    const { 
      location, budget, gender, smoking, cleanliness, bio, 
      isLookingForRoommate, hasApartment, removeImage,
      foodPreference, sleepSchedule,
      name, email, password 
    } = req.body;

    // 1. Base update object
    let updateData = {
      location, budget, gender, smoking, cleanliness, bio, 
      isLookingForRoommate, hasApartment,
      foodPreference, sleepSchedule
    };

    // 2. Handle Name & Email Update
    // Check for undefined to allow empty strings if user clears them
    if (name !== undefined) updateData.name = name;
    if (email !== undefined) updateData.email = email;

    // 3. Handle Password
    if (password && password.trim() !== '') {
      const salt = await bcrypt.genSalt(10);
      updateData.password = await bcrypt.hash(password, salt);
    }

    // 4. Handle Image
    if (req.file) {
      updateData.profileImage = req.file.filename;
    } else if (removeImage === 'true') {
      updateData.profileImage = ''; 
    }

    // 5. Mark Profile Complete
    if (req.user.role !== 'admin') {
       updateData.isProfileComplete = true;
    }

    // 6. Update
    const user = await User.findByIdAndUpdate(req.user.id, updateData, { new: true }).select('-password');
    res.json(user);

  } catch (err) {
    console.error("PROFILE UPDATE ERROR:", err); 
    res.status(500).send('Server Error');
  }
};

exports.getMatches = async (req, res) => {
  try {
    const currentUser = await User.findById(req.user.id);
    
    // Safety check
    if (!currentUser || !currentUser.location) return res.json([]);

    // --- IMPROVED MATCHING LOGIC ---
    // 1. Create a regex to match location regardless of Case (Upper/Lower)
    // 2. Trim whitespace
    const locationRegex = new RegExp(currentUser.location.trim(), 'i');

    const matches = await User.find({
      location: { $regex: locationRegex }, // Use Regex for flexible matching
      _id: { $ne: currentUser._id },       // Exclude myself
      isProfileComplete: true,
      isLookingForRoommate: 'yes'
    }).select('-password'); 
    
    res.json(matches);
  } catch (err) { 
    console.error(err);
    res.status(500).send('Server Error'); 
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    // Return all users (exclude password) sorted by newest first
    const users = await User.find({ role: { $ne: 'admin' } }) // Optional: Hide other admins
      .select('-password')
      .sort({ createdAt: -1 });
      
    res.json(users);
  } catch (err) { 
    console.error(err);
    res.status(500).send('Server Error'); 
  }
};