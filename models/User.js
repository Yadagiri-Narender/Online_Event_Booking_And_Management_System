class User {
    constructor(db) {
        this.db = db;
    }
    create(user, callback) {
        this.db.run('INSERT INTO Users (name, email, password, role) VALUES (?, ?, ?, ?)', 
            [user.name, user.email, user.password, user.role], callback);
    }
    findByEmail(email, callback) {
        this.db.get('SELECT * FROM Users WHERE email = ?', [email], callback);
    }
    findAll(callback) {
        this.db.all('SELECT id, name, email, role FROM Users', callback);
    }
}
module.exports = (db) => new User(db);