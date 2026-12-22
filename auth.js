// auth.js
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET || JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be set to at least 32 characters.');
}

function authenticateToken(req, res, next) {
    const token = req.header('Authorization')?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Access denied. No token provided.' });
    
    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: 'Invalid or expired token.' });
        req.user = user;
        next();
    });
}

function authorizeRole(role) {
    return (req, res, next) => {
        // Admin overrides all roles
        if (req.user.role !== role && req.user.role !== 'admin') { 
            return res.status(403).json({ error: 'Forbidden. Insufficient role permissions.' });
        }
        next();
    };
}

// 💡 CRITICAL FIX: Export the functions as a properties of an object
module.exports = { authenticateToken, authorizeRole, JWT_SECRET };