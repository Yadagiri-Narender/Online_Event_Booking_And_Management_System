class Booking {
    constructor(db) {
        this.db = db;
    }
    create(booking, callback) {
        this.db.run('INSERT INTO Bookings (user_id, event_id, ticket_id, booked_quantity) VALUES (?, ?, ?, ?)', 
            [booking.user_id, booking.event_id, booking.ticket_id, booking.booked_quantity || 1], callback);
    }
    findAll(callback) {
        this.db.all('SELECT * FROM Bookings', callback);
    }
}
module.exports = (db) => new Booking(db);