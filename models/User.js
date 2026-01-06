const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  
  // --- FIXED: Added name field ---
  name: { type: String, default: '' }, 

  role: { type: String, default: 'user' }, 
  isProfileComplete: { type: Boolean, default: false },
  
  // Image
  profileImage: { type: String, default: '' }, 

  // Status Fields
  isLookingForRoommate: { type: String, default: 'yes' },
  hasApartment: { type: String, default: 'no' },

  // Profile Fields
  location: String,
  budget: { type: String }, 
  gender: String,

  // Preferences
  foodPreference: { 
    type: String, 
    enum: ['veg', 'non-veg', 'vegan', 'all', 'any'], 
    default: 'any' 
  },
  sleepSchedule: { 
    type: String, 
    enum: ['early-bird', 'night-owl', 'flexible'], 
    default: 'flexible' 
  },

  smoking: { type: String, enum: ['smoker', 'non-smoker', 'any'] },
  cleanliness: { type: String, enum: ['messy', 'standard', 'neat'] },
  bio: String,
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);