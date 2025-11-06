const express = require('express');
const Booking = require('../models/Booking');
const { authenticateToken } = require('../auth');
const { sendBookingConfirmation } = require('../email_sender');

module.exports = (db) => {
    const router = express.Router();
    const bookingModel = Booking(db);

    router.post('/', authenticateToken, (req, res) => {
        const { event_id } = req.body;
        let { quantity = 1 } = req.body; 

        quantity = parseInt(quantity);
        if (isNaN(quantity) || quantity <= 0) {
             return res.status(400).json({ error: 'Invalid ticket quantity requested.' });
        }

        const query = `
            SELECT 
                E.seats, E.title AS event_title, U.email AS user_email
            FROM Events E
            JOIN Users U ON U.id = ? 
            WHERE E.id = ? AND E.status = 'approved'
        `;

        db.get(query, [req.user.id, event_id], (err, row) => {
            if (err) return res.status(500).json({ error: err.message });
            
            if (!row || row.seats === undefined) return res.status(404).json({ error: 'Event not found or not approved.' });
            
            if (row.seats < quantity) {
                return res.status(400).json({ error: `Not enough seats available. Only ${row.seats} seats remain.` });
            }

            const ticket_id = 'TICKET-' + Date.now().toString(36).toUpperCase();
            const bookingData = { user_id: req.user.id, event_id, ticket_id, booked_quantity: quantity };

            bookingModel.create(bookingData, function(createErr) {
                if (createErr) return res.status(500).json({ error: createErr.message });
                
                db.run('UPDATE Events SET seats = seats - ? WHERE id = ?', [quantity, event_id], (updateErr) => {
                    if (updateErr) console.error("Failed to decrement seats:", updateErr.message);
                });
                
                sendBookingConfirmation(row.user_email, row.event_title, ticket_id, quantity);
                console.log(`Confirmation email simulated for ${row.user_email}.`);

                res.json({ ticket_id, booked_quantity: quantity, message: 'Booking confirmed.' });
            });
        });
    });

    // 🚀 NEW ENDPOINT: Fetch all bookings for the logged-in user (Includes Event Image URL)
    router.get('/my-bookings', authenticateToken, (req, res) => {
        const query = `
            SELECT 
                B.id, B.ticket_id, B.booked_quantity, E.title AS event_title, E.date AS event_date,
                E.image_url AS event_image_url  /* 💡 FINAL FIX: Fetching the image URL */
            FROM Bookings B
            JOIN Events E ON B.event_id = E.id
            WHERE B.user_id = ?
            ORDER BY B.id DESC
            LIMIT 5 
        `;

        db.all(query, [req.user.id], (err, bookings) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(bookings);
        });
    });

    return router;
};