process.env.JWT_SECRET = 'test-secret-with-at-least-thirty-two-characters';

const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const request = require('supertest');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../auth');
const authRoutes = require('../routes/auth');

describe('registration and JWT deployment configuration', () => {
    let db;
    let app;

    beforeEach((done) => {
        db = new sqlite3.Database(':memory:', (openError) => {
            if (openError) return done(openError);

            db.run(`CREATE TABLE Users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                role TEXT DEFAULT 'user'
            )`, (schemaError) => {
                if (schemaError) return done(schemaError);

                app = express();
                app.use(express.json());
                app.use('/api/auth', authRoutes(db));
                done();
            });
        });
    });

    afterEach((done) => {
        db.close(done);
    });

    test('rejects attempts to self-register as admin', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send({ name: 'Test Admin', email: 'admin@example.com', password: 'strong-password', role: 'admin' });

        expect(response.status).toBe(400);

        const rows = await new Promise((resolve, reject) => {
            db.all('SELECT id FROM Users', (error, users) => error ? reject(error) : resolve(users));
        });
        expect(rows).toHaveLength(0);
    });

    test('signs in using the configured JWT secret', async () => {
        await request(app)
            .post('/api/auth/register')
            .send({ name: 'Test User', email: 'user@example.com', password: 'strong-password' })
            .expect(200);

        const response = await request(app)
            .post('/api/auth/login')
            .send({ email: 'user@example.com', password: 'strong-password' })
            .expect(200);

        expect(jwt.verify(response.body.token, JWT_SECRET).role).toBe('user');
    });
});
