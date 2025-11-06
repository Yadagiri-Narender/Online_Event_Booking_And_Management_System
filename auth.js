// auth.js
const jwt = require('jsonwebtoken');

const SECRET_KEY = 'secretkey';

function authenticateToken(req, res, next) {
    const token = req.header('Authorization')?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Access denied. No token provided.' });
    
    jwt.verify(token, SECRET_KEY, (err, user) => {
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
module.exports = { authenticateToken, authorizeRole };