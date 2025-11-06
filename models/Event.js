class Event {
    constructor(db) {
        this.db = db;
    }
    create(event, callback) {
        this.db.run('INSERT INTO Events (title, description, date, location, seats, organizer_id, status, price, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', 
            [event.title, event.description, event.date, event.location, event.seats, event.organizer_id, event.status, event.price, event.image_url], 
            callback);
    }
    findAll(callback) {
        this.db.all('SELECT * FROM Events WHERE status = "approved" ORDER BY date ASC', callback);
    }
    findByOrganizer(organizer_id, callback) {
        this.db.all('SELECT * FROM Events WHERE organizer_id = ? ORDER BY date DESC', [organizer_id], callback);
    }
    updateStatus(id, status, callback) {
        this.db.run('UPDATE Events SET status = ? WHERE id = ?', [status, id], callback);
    }
}
module.exports = (db) => new Event(db);