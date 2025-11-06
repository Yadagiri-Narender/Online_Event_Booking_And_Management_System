const express = require('express');
const User = require('../models/User');
const Event = require('../models/Event');
const Booking = require('../models/Booking');
// Assumes the separate auth.js file is in the parent directory
const { authenticateToken, authorizeRole } = require('../auth'); 

// Simulated notification function (for logging rejection/approval status)
function notifyOrganizer(organizerId, eventTitle, status) {
    console.log("--- ORGANIZER NOTIFICATION SIMULATION ---");
    console.log(`To Organizer ID: ${organizerId}`);
    console.log(`Message: Your event '${eventTitle}' was ${status.toUpperCase()} by the administrator.`);
    console.log("-----------------------------------------");
}

module.exports = (db) => {
    const router = express.Router();
    const userModel = User(db);
    const eventModel = Event(db);
    const bookingModel = Booking(db);

    // CRITICAL: Middleware applies role check to ALL routes in this file
    router.use(authenticateToken, authorizeRole('admin'));

    // ------------------------------------
    // USER MANAGEMENT
    // ------------------------------------

    // GET /users - View all users
    router.get('/users', (req, res) => {
        userModel.findAll((err, users) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(users);
        });
    });

    // DELETE /users/:id - Delete User
    router.delete('/users/:id', (req, res) => {
        const userId = req.params.id;
        db.run('DELETE FROM Users WHERE id = ?', userId, function(err) {
            if (err) return res.status(500).json({ error: err.message });
            if (this.changes === 0) return res.status(404).json({ error: 'User not found.' });
            res.json({ message: `User ID ${userId} deleted successfully.` });
        });
    });
    
    // ------------------------------------
    // EVENT MANAGEMENT (CRUD)
    // ------------------------------------

    // GET /events - View only PENDING and REJECTED events (Action Required Queue)
    router.get('/events', (req, res) => {
        const query = `
            SELECT * FROM Events 
            WHERE status != 'approved'  
            ORDER BY date DESC
        `;
        db.all(query, (err, events) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(events);
        });
    });

    // POST /events - Admin Create Event (Admin automatically approves and assigns to self)
    router.post('/events', (req, res) => {
        const { title, description, date, location, seats, price = 0, image_url } = req.body;
        // Admin force-sets status to 'approved' and takes ownership if organizer_id is missing
        const organizer_id = req.body.organizer_id || req.user.id;
        
        const event = { title, description, date, location, seats, price: parseFloat(price), image_url, organizer_id, status: 'approved' };
        
        if (!event.title || !event.date || !event.seats || event.seats <= 0) {
            return res.status(400).json({ error: 'Title, date, and valid seats are required.' });
        }

        eventModel.create(event, function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.status(201).json({ message: `Admin created and approved event: ${event.title}`, eventId: this.lastID });
        });
    });

    // PUT /events/:id - Admin Update Event (Full modification)
    router.put('/events/:id', (req, res) => {
        const eventId = req.params.id;
        const updates = req.body;
        const setClauses = [];
        const values = [];

        // Only allow modification of whitelisted fields
        Object.keys(updates).forEach(key => {
            if (['title', 'description', 'date', 'location', 'seats', 'price', 'status', 'image_url', 'organizer_id'].includes(key)) {
                setClauses.push(`${key} = ?`);
                values.push(updates[key]);
            }
        });

        if (setClauses.length === 0) {
            return res.status(400).json({ error: 'No valid fields provided for update.' });
        }

        values.push(eventId);
        const query = `UPDATE Events SET ${setClauses.join(', ')} WHERE id = ?`;

        db.run(query, values, function(err) {
            if (err) return res.status(500).json({ error: err.message });
            if (this.changes === 0) return res.status(404).json({ error: 'Event not found or no changes made.' });
            res.json({ message: `Event ID ${eventId} updated successfully by Admin.` });
        });
    });
    
    // DELETE /events/:id - Delete Event 
    router.delete('/events/:id', (req, res) => {
        const eventId = req.params.id;
        db.run('DELETE FROM Events WHERE id = ?', eventId, function(err) {
            if (err) return res.status(500).json({ error: err.message });
            if (this.changes === 0) return res.status(404).json({ error: 'Event not found.' });
            
            // Delete associated bookings
            db.run('DELETE FROM Bookings WHERE event_id = ?', eventId); 
            
            res.json({ message: `Event ID ${eventId} and associated bookings deleted successfully.` });
        });
    });

    // PUT /events/:id/status - Approve/reject events
    router.put('/events/:id/status', (req, res) => {
        const eventId = req.params.id;
        const { status } = req.body;
        const validStatuses = ['approved', 'rejected', 'pending'];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({ error: 'Invalid status provided.' });
        }

        db.get('SELECT title, organizer_id FROM Events WHERE id = ?', [eventId], (err, event) => {
            if (err || !event) return res.status(404).json({ error: 'Event not found.' });

            eventModel.updateStatus(eventId, status, function(updateErr) {
                if (updateErr) return res.status(500).json({ error: updateErr.message });
                
                notifyOrganizer(event.organizer_id, event.title, status);
                
                res.json({ message: `Event status updated to ${status}` });
            });
        });
    });

    // ------------------------------------
    // BOOKING MANAGEMENT
    // ------------------------------------

    // GET /bookings - View all bookings 
    router.get('/bookings', (req, res) => {
        bookingModel.findAll((err, bookings) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(bookings);
        });
    });

    // DELETE /bookings/:id - Delete Booking (Admin power to cancel and restore seats)
    router.delete('/bookings/:id', (req, res) => {
        const bookingId = req.params.id;

        // CRITICAL: Fetch details to restore seats before deletion
        db.get('SELECT event_id, booked_quantity FROM Bookings WHERE id = ?', [bookingId], (err, booking) => {
            if (err) return res.status(500).json({ error: err.message });
            if (!booking) return res.status(404).json({ error: 'Booking not found.' });

            // Restore seats to the event
            db.run('UPDATE Events SET seats = seats + ? WHERE id = ?', 
                [booking.booked_quantity, booking.event_id], 
                (updateErr) => {
                    if (updateErr) console.error("Error restoring seats (Admin Delete):", updateErr.message);

                    // Delete the booking record
                    db.run('DELETE FROM Bookings WHERE id = ?', bookingId, function(deleteErr) {
                        if (deleteErr) return res.status(500).json({ error: deleteErr.message });
                        res.json({ message: `Booking ID ${bookingId} successfully deleted and ${booking.booked_quantity} seats restored.` });
                    });
                }
            );
        });
    });

    return router;
};