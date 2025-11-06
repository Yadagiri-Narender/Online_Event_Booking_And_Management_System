const express = require('express');
const Event = require('../models/Event');
const { authenticateToken, authorizeRole } = require('../auth');
const jwt = require('jsonwebtoken');
const fs = require('fs'); 
const path = require('path');

module.exports = (db, upload) => { 
    const router = express.Router();
    const eventModel = Event(db);

    // 1. GET /api/events - Public endpoint with Admin visibility bypass
    router.get('/', (req, res) => {
        const token = req.header('Authorization')?.split(' ')[1];
        let query = 'SELECT * FROM Events WHERE status = "approved" ORDER BY date ASC';
        
        // Attempt to check if an Admin token is present and valid
        if (token) {
            const SECRET_KEY = 'secretkey'; 
            
            jwt.verify(token, SECRET_KEY, (err, user) => {
                if (!err && user.role === 'admin') {
                    query = 'SELECT * FROM Events ORDER BY date ASC'; 
                }
            });
        }

        db.all(query, (err, events) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(events);
        });
    });

    // 2. GET /api/events/:id 
    router.get('/:id', (req, res) => {
        const eventId = req.params.id;
        db.get('SELECT * FROM Events WHERE id = ? AND status = "approved"', [eventId], (err, event) => {
            if (err) return res.status(500).json({ error: err.message });
            if (!event) return res.status(404).json({ error: 'Event not found or not yet approved.' });
            res.json(event);
        });
    });

    // 3. POST /api/events - Organizer Event Creation
    router.post('/', 
        authenticateToken, 
        authorizeRole('organizer'), 
        upload.single('image'),
        (req, res) => {
            const { title, description, date, location, seats, price = 0 } = req.body;
            
            // Image URL construction, using '/' for web paths
            const image_url = req.file ? `images/${req.file.filename}` : null; 
            
            const eventStatus = 'pending';
            
            if (!title || !date || !seats || !location || seats <= 0 || !image_url) {
                 // Cleanup: If validation fails, delete the orphaned uploaded file
                 if (req.file) { 
                    fs.unlink(req.file.path, (err) => {
                        if(err) console.error("Failed to delete orphaned file:", err);
                    });
                 }
                 return res.status(400).json({ error: 'Title, date, location, valid seats, and an image are required.' });
            }
            
            const event = { 
                title, 
                description, 
                date, 
                location, 
                seats: parseInt(seats), 
                organizer_id: req.user.id, 
                status: eventStatus, 
                price: parseFloat(price),
                image_url: image_url
            };
            
            eventModel.create(event, function(err) {
                if (err) {
                    console.error("Event Creation DB Error:", err.message);
                    return res.status(500).json({ error: err.message });
                }
                
                const message = 'Event created successfully and has been sent for Admin approval.';

                res.json({ message: message, image_url: image_url });
            });
        }
    );

    // 4. GET /api/events/my-events 
    router.get('/my-events', authenticateToken, authorizeRole('organizer'), (req, res) => {
        eventModel.findByOrganizer(req.user.id, (err, events) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(events);
        });
    });

    return router;
};