# Event Management System

A full-stack event booking application that allows users to create, manage, and book events. The system supports multiple user roles including admin, organizers, and regular users.

## 🚀 Features

- **User Management**
  - Multi-role authentication (Admin, Organizer, User)
  - Secure login and registration
  - JWT-based authentication

- **Event Management**
  - Create and manage events
  - Event approval workflow
  - Image upload support for event banners
  - Event status tracking (pending, approved, rejected)

- **Booking System**
  - Real-time seat availability
  - Ticket generation
  - Booking management
  - Price calculations with different ticket types

- **Admin Dashboard**
  - User management
  - Event approval/rejection
  - Booking oversight
  - System statistics

## 🛠️ Technology Stack

- **Backend**
  - Node.js with Express
  - SQLite3 database
  - JWT for authentication
  - Multer for file uploads

- **Frontend**
  - HTML5, CSS3
  - Vanilla JavaScript
  - Responsive design
  - Client-side validation

## 🔧 Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/event-management.git
cd event-management
```

2. Install dependencies:
```bash
npm install
```

3. Configure the required secrets, then start the server. `JWT_SECRET` must be at least 32 characters. To enable the admin account, also set `ADMIN_EMAIL` and an `ADMIN_PASSWORD` of at least 12 characters.

PowerShell example:
```powershell
$env:JWT_SECRET = "<a random secret with at least 32 characters>"
$env:ADMIN_EMAIL = "admin@example.com"
$env:ADMIN_PASSWORD = "<a strong password with at least 12 characters>"
npm start
```

The application will be running on the port in `PORT`, or `http://localhost:4000` when running locally without `PORT`.

## Railway Deployment

Connect the repository's `master` branch to Railway. Set these service variables:

- `JWT_SECRET`: a randomly generated value of at least 32 characters
- `ADMIN_EMAIL`: the administrator's email address
- `ADMIN_PASSWORD`: a strong password of at least 12 characters
- `EVENT_BOOKING_DB_PATH`: `/app/data_runtime/event_booking.db`
- `EVENT_IMAGE_DIR`: `/app/data_runtime/images`

Attach a Railway volume mounted at `/app/data_runtime` so the SQLite database and uploaded event images survive redeployments. Configure the health check path as `/api/health`. The web client uses same-origin API URLs, so it works behind Railway's generated domain.

## 📊 Database Schema

The application uses SQLite with the following main tables:

- **Users**: Stores user information and roles
- **Events**: Manages event details and status
- **Bookings**: Handles ticket bookings and seat allocation

## 👥 User Roles

1. **Admin**
   - Manage all users
   - Approve/reject events
   - View all bookings
   - System-wide access

2. **Organizer**
   - Create events
   - Manage own events
   - View event bookings

3. **User**
   - View approved events
   - Book tickets
   - Manage own bookings

## 📁 Project Structure

```
├── public/           # Static files
│   ├── images/      # Event images
│   ├── js/          # Client-side JavaScript
│   └── *.html       # HTML pages
├── routes/          # Express routes
├── models/          # Database models
├── auth.js          # Authentication middleware
├── server.js        # Main application file
└── package.json     # Project dependencies
```

## 🔐 API Endpoints

### Authentication
- POST `/api/auth/login`
- POST `/api/auth/register`

### Events
- GET `/api/events`
- GET `/api/events/:id`
- POST `/api/events`
- PUT `/api/events/:id`
- DELETE `/api/events/:id`

### Bookings
- GET `/api/bookings`
- POST `/api/bookings`
- DELETE `/api/bookings/:id`

### Admin
- GET `/api/admin/users`
- GET `/api/admin/events`
- PUT `/api/admin/events/:id/status`
- DELETE `/api/admin/users/:id`

## 📝 License

ISC

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a new Pull Request