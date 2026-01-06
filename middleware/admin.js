module.exports = function(req, res, next) {
  // DEBUGGING LOGS
  console.log("--- Admin Middleware Debug ---");
  console.log("User in Request:", req.user); // Should show { id: '...', role: '...' }

  // Checks if the user info (added by auth middleware) has role 'admin'
  if (req.user && req.user.role === 'admin') {
    console.log("Access Granted");
    next();
  } else {
    console.log("Access Denied. Role found:", req.user ? req.user.role : 'None');
    res.status(403).json({ msg: 'Access denied. Admins only.' });
  }
};