const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const bcrypt = require('bcryptjs'); 
const multer = require('multer'); 
const fs = require('fs'); 

const app = express();
const databasePath = path.resolve(process.env.EVENT_BOOKING_DB_PATH || path.join(__dirname, 'event_booking.db'));
const imageDirectory = path.resolve(process.env.EVENT_IMAGE_DIR || path.join(__dirname, 'public', 'images'));

const adminEmail = process.env.ADMIN_EMAIL && process.env.ADMIN_EMAIL.trim();
const adminPassword = process.env.ADMIN_PASSWORD;

if (Boolean(adminEmail) !== Boolean(adminPassword)) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set together.');
}
if (adminPassword && adminPassword.length < 12) {
    throw new Error('ADMIN_PASSWORD must be at least 12 characters.');
}

fs.mkdirSync(path.dirname(databasePath), { recursive: true });
fs.mkdirSync(imageDirectory, { recursive: true });

app.use(cors());
app.use(bodyParser.json()); 

// --- MULTER CONFIGURATION (Image Storage) ---
// Define storage destination and filename logic
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, imageDirectory);
    },
    filename: (req, file, cb) => {
        // Create a unique filename: event-timestamp-original-extension
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, 'event-' + uniqueSuffix + ext);
    }
});

const upload = multer({ storage: storage });
// --- END MULTER CONFIGURATION ---


// Serves files directly from the 'public' folder
app.use('/images', express.static(imageDirectory));
app.use(express.static(path.join(__dirname, 'public')));

// Connect to the database
const db = new sqlite3.Database(databasePath, (err) => {
    if (err) {
        console.error("Database connection error:", err.message);
        throw err;
    }
    console.log(`DB connected successfully to ${databasePath}`);
});

// Define the asynchronous setup function
const initializeDatabase = () => {
    db.serialize(() => {
        // --- Schema Creation ---
        db.run(`CREATE TABLE IF NOT EXISTS Users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT DEFAULT 'user'
        )`);
        db.run(`CREATE TABLE IF NOT EXISTS Events (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT,
            date TEXT NOT NULL,
            location TEXT,
            seats INTEGER NOT NULL,
            organizer_id INTEGER,
            status TEXT DEFAULT 'pending',
            price REAL DEFAULT 0.0, 
            image_url TEXT,
            FOREIGN KEY (organizer_id) REFERENCES Users(id)
        )`);
        db.run(`CREATE TABLE IF NOT EXISTS Bookings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            event_id INTEGER,
            ticket_id TEXT UNIQUE NOT NULL,
            booked_quantity INTEGER DEFAULT 1, 
            FOREIGN KEY (user_id) REFERENCES Users(id),
            FOREIGN KEY (event_id) REFERENCES Events(id)
        )`);

        db.run("UPDATE Users SET role = 'user' WHERE role = 'admin' AND email != ?", [adminEmail || ''], (err) => {
            if (err) {
                console.error('Error removing unconfigured admin access:', err.message);
                return;
            }
            if (!adminEmail) {
                console.warn('Admin account is not configured. Set ADMIN_EMAIL and ADMIN_PASSWORD to create one.');
                return;
            }

            bcrypt.hash(adminPassword, 12, (hashErr, hash) => {
                if (hashErr) {
                    console.error('Error hashing configured admin password:', hashErr.message);
                    return;
                }
                db.run(
                    `INSERT INTO Users (name, email, password, role) VALUES (?, ?, ?, 'admin')
                     ON CONFLICT(email) DO UPDATE SET password = excluded.password, role = 'admin'`,
                    ['System Admin', adminEmail, hash],
                    (insertErr) => {
                        if (insertErr) {
                            console.error('Error configuring admin account:', insertErr.message);
                        } else {
                            console.log(`Admin account configured for ${adminEmail}.`);
                        }
                    }
                );
            });
        });
        
        // --- INSERT 16 BUILT-IN EVENTS (Image Paths Hardened) ---
        const BUILT_IN_ORGANIZER_ID = 1;

        const eventsToInsert = [
             { id: 1, title: 'FutureTech AI Summit 2026', desc: 'Premier conference on Generative AI and Robotics. Keynotes by industry leaders.', date: '2026-06-15', location: 'Convention Center Hall A', seats: 800, price: 199.00, image_url: 'images/event_1_tech.png' },
             { id: 2, title: 'Digital Marketing Masterclass', desc: 'A full-day workshop covering SEO, PPC, and social media strategy for business growth.', date: '2026-04-20', location: 'Business Tower, Suite 1201', seats: 80, price: 89.99, image_url: 'images/event_2_marketing.png' },
             { id: 3, title: 'Web Dev & Figma Workshop', desc: 'Hands-on training for modern web design workflows and prototyping.', date: '2026-01-25', location: 'Innovation Hub 2nd Floor', seats: 45, price: 55.00, image_url: 'images/event_3_design.png' },
             { id: 4, title: 'Cyber Security Meetup', desc: 'Evening session on protecting networks and ethical hacking fundamentals.', date: '2025-12-10', location: 'City Tech Center', seats: 150, price: 25.00, image_url: 'images/event_4_cyber.png' },
             
             { id: 5, title: 'The Great Wine & Cheese Festival', desc: 'Sample regional wines and artisan cheeses from local producers. Live music.', date: '2026-05-15', location: 'Central Park Pavilion', seats: 450, price: 45.00, image_url: 'images/event_5_wine.png' },
             { id: 6, title: 'Silent Disco: Retro 80s Night', desc: 'Grab your headphones and groove to synth-pop classics under the city lights!', date: '2025-11-28', location: 'Skyline Rooftop Venue', seats: 300, price: 35.50, image_url: 'images/event_6_disco.png' },
             { id: 7, title: 'Local Filmmakers Screening Night', desc: 'Showcase of short films from emerging local talent. Q&A with the directors.', date: '2025-12-05', location: 'Art Cinema Hall 3', seats: 180, price: 12.50, image_url: 'images/event_7_film.png' },
             { id: 8, title: 'Advanced Watercolor Techniques', desc: 'Art workshop focusing on texture and light control with professional watercolorists.', date: '2026-02-20', location: 'Artisan Studio Annex', seats: 15, price: 45.99, image_url: 'images/event_8_art.png' },
             
             { id: 9, title: 'Community Coding Bootcamp Intro', desc: 'A free introductory lecture on full-stack web development pathways for beginners.', date: '2026-01-05', location: 'City Library Auditorium', seats: 100, price: 0.00, image_url: 'images/event_9_coding.png' },
             { id: 10, title: 'Annual Charity 5K Run', desc: 'Run for a cause! A family-friendly 5K followed by a community fun fair.', date: '2026-04-05', location: 'City Park Oval Track', seats: 2000, price: 15.00, image_url: 'images/event_10_run.png' },
             { id: 11, title: 'Startup Pitch Day', desc: 'Local entrepreneurs pitch their ideas to a panel of investors and mentors.', date: '2026-03-01', location: 'Chamber of Commerce Hall', seats: 75, price: 0.00, image_url: 'images/event_11_pitch.png' },
             { id: 12, title: 'Public Health Seminar: Vaccines', desc: 'Free information session with local doctors on common vaccine myths and facts.', date: '2025-12-18', location: 'Community Center Main Hall', seats: 350, price: 0.00, image_url: 'images/event_12_health.png' },

             { id: 13, title: 'City Chess Tournament Finals', desc: 'Watch the best local chess players compete for the championship title.', date: '2026-03-10', location: 'Grand Chess Club', seats: 60, price: 10.00, image_url: 'images/event_13_chess.png' },
             { id: 14, title: 'Professional E-Sports League Finals', desc: 'The biggest gaming tournament of the year. Limited VIP seats available.', date: '2026-07-08', location: 'Arena Stadium East Wing', seats: 1500, price: 75.00, image_url: 'images/event_14_esports.png' },
             { id: 15, title: 'Advanced Python for Data Science', desc: 'A two-day course focusing on Pandas, NumPy, and predictive modeling.', date: '2026-02-14', location: 'University Hall B', seats: 65, price: 149.99, image_url: 'images/event_15_python.png' },
             
             { id: 16, title: 'Executive Networking Gala', desc: 'Exclusive black-tie dinner and auction for charity. Requires Admin approval.', date: '2026-08-15', location: 'The Ritz Ballroom', seats: 150, price: 250.00, status: 'pending', image_url: 'images/event_16_gala.png' }
        ];

        eventsToInsert.forEach(event => {
            // FIX: Ensure path uses forward slashes for SQLite compatibility (prevents the '/' error)
            const imageUrlSafe = event.image_url ? event.image_url.replace(/\\/g, '/') : null;
            
            db.run(`INSERT OR IGNORE INTO Events (id, title, description, date, location, seats, organizer_id, status, price, image_url)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, 
                     [event.id, event.title, event.desc, event.date, event.location, event.seats, BUILT_IN_ORGANIZER_ID, event.status || 'approved', event.price, imageUrlSafe], 
                     (err) => {
                         if (err && !err.message.includes('UNIQUE')) {
                             console.error(`Error inserting event ${event.id}:`, err.message);
                         }
                     }
            );
        });
        // --- END BUILT-IN EVENTS ---
    });
};

initializeDatabase(); 

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

// Import and use routes. Pass the upload middleware instance to the events route.
app.use('/api/auth', require('./routes/auth')(db));
app.use('/api/events', require('./routes/events')(db, upload)); 
app.use('/api/bookings', require('./routes/bookings')(db));
app.use('/api/admin', require('./routes/admin')(db));

// Serve the index/home page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'home.html'));
});

const PORT = Number(process.env.PORT) || 4000;
app.listen(PORT, '0.0.0.0', () => console.log(`Server running on port ${PORT}`));