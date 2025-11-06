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

3. Start the server:
```bash
npm start
```

The application will be running at `http://localhost:4000`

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

## 🔑 Default Admin Access

```
Email: admin@system.com
Password: password123
```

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