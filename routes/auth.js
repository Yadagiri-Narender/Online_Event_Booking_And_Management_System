const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User'); // Correct path relative to 'routes' folder

module.exports = (db) => {
    const router = express.Router();
    const userModel = User(db);

    const SECRET_KEY = 'secretkey';

    router.post('/register', (req, res) => {
        const { name, email, password, role = 'user' } = req.body;
        
        if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters.' });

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
        const { email, password } = req.body;
        userModel.findByEmail(email, (err, user) => {
            
            if (err || !user) return res.status(401).json({ error: 'Invalid credentials' });
            
            bcrypt.compare(password, user.password, (err, match) => {
                if (err || !match) return res.status(401).json({ error: 'Invalid credentials' });
                
                const token = jwt.sign({ id: user.id, role: user.role }, SECRET_KEY, { expiresIn: '1d' }); 
                res.json({ token, role: user.role, user_id: user.id }); 
            });
        });
    });

    return router;
};