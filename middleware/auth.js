const jwt = require('jsonwebtoken');

// FIX: Changed 'module.exports =' to 'exports.protect ='
// This matches the: const { protect } = require(...) in your routes file.
exports.protect = function(req, res, next) {
  // 1. Get token from header
  const authHeader = req.header('Authorization');
  let token;

  // 2. Check if it starts with "Bearer "
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1]; // Remove 'Bearer ' and keep the token
  } else {
    // Fallback: Check for x-auth-token (legacy support)
    token = req.header('x-auth-token');
  }

  // 3. Check if no token
  if (!token) {
    return res.status(401).json({ msg: 'No token, authorization denied' });
  }

  // 4. Verify token
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // IMPORTANT: Ensure your jwt.sign uses 'id' or 'user.id'. 
    // Usually decoded is { id: '...' }. 
    // We assign it to req.user so controllers can use req.user.id
    req.user = decoded; 
    
    next();
  } catch (err) {
    res.status(401).json({ msg: 'Token is not valid' });
  }
};
