const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User'); // Correct path relative to 'routes' folder
const { JWT_SECRET } = require('../auth');

module.exports = (db) => {
    const router = express.Router();
    const userModel = User(db);

    router.post('/register', (req, res) => {
        const { name, email, password, role = 'user' } = req.body || {};

        if (typeof name !== 'string' || !name.trim() ||
            typeof email !== 'string' || !email.trim() ||
            typeof password !== 'string' || password.length < 6) {
            return res.status(400).json({ error: 'Name, email, and a password of at least 6 characters are required.' });
        }
        if (!['user', 'organizer'].includes(role)) {
            return res.status(400).json({ error: 'Only user or organizer accounts can be registered.' });
        }

        bcrypt.hash(password, 10, (err, hash) => {
            if (err) {
                console.error("Bcrypt Hashing Error during registration:", err);
                return res.status(500).json({ error: 'Failed to process password during registration.' });
            }
            
            userModel.create({ name, email, password: hash, role }, function(dbErr) {
                if (dbErr && dbErr.message.includes('UNIQUE constraint failed')) {
                    return res.status(400).json({ error: 'Email already registered.' });
                }
                if (dbErr) {
                    console.error("Database Error during registration:", dbErr);
                    return res.status(500).json({ error: 'Database error during registration.' });
                }
                res.json({ message: 'User registered successfully' });
            });
        });
    });

    router.post('/login', (req, res) => {
        const { email, password } = req.body || {};
        if (typeof email !== 'string' || typeof password !== 'string') {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        userModel.findByEmail(email, (err, user) => {
            
            if (err || !user) return res.status(401).json({ error: 'Invalid credentials' });
            
            bcrypt.compare(password, user.password, (err, match) => {
                if (err || !match) return res.status(401).json({ error: 'Invalid credentials' });
                
                const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '1d' });
                res.json({ token, role: user.role, user_id: user.id }); 
            });
        });
    });

    return router;
};