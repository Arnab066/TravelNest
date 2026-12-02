# TravelNest – Property Booking Platform

TravelNest is a full-stack vacation rental and property booking platform that connects guests with property hosts. It provides separate experiences for discovering properties, managing reservations, publishing listings, and handling guest reviews.

Built as a monorepo using React, Vite, Node.js, Express.js, and MongoDB, the application also includes a local JSON database fallback, allowing it to run without an external database configuration.

**Technology Stack:** React 19 · Vite · Node.js · Express.js · MongoDB · Mongoose · JWT

---

## Features at a Glance

### Guest Experience

- **Property Discovery:** Browse available properties, explore categories, and search listings using location keywords.
- **Property Details:** View property descriptions, images, pricing, amenities, and host information.
- **Booking Management:** Select check-in and check-out dates, specify the number of guests, and view the calculated booking price.
- **Stays Dashboard:** View personal reservations and track booking statuses, including pending, confirmed, rejected, and cancelled.
- **Property Reviews:** Submit ratings and written reviews for properties after obtaining a confirmed reservation.

### Host Experience

- **Host Dashboard:** View and manage properties published by the host.
- **Listing Management:** Create, update, and delete property listings.
- **Property Configuration:** Set property descriptions, locations, prices, categories, images, amenities, and guest capacity.
- **Reservation Management:** View incoming booking requests and approve or reject reservations.
- **Booking Control:** Manage reservations associated with the host's properties.

### Core Engineering

- **Dual-Mode Database Layer:** Uses MongoDB through Mongoose when `MONGO_URI` is configured. Otherwise, it falls back to a local JSON-based database.
- **JWT Authentication:** Implements token-based authentication with protected API routes.
- **Password Security:** Hashes user passwords using bcryptjs before storing them.
- **Role-Based Authorization:** Separates guest and host permissions to control access to protected operations.
- **RESTful API Architecture:** Organizes backend functionality into dedicated routes, controllers, and middleware.
- **Responsive Frontend:** Uses reusable React components and custom CSS with CSS Custom Properties.

---

## System Flowchart

The following diagram illustrates how the frontend communicates with the Express backend, how authentication is handled, and how application data is stored through the database adapter.

```mermaid
graph TD
    subgraph Frontend ["Frontend - React and Vite"]
        A["App.jsx - View Controller"]
        B["Navbar"]
        C["Home - Property Discovery"]
        D["ListingDetail - Booking and Reviews"]
        E["Dashboard - Guest and Host"]
        F["AuthContext - Session Management"]

        A --> B
        A --> C
        A --> D
        A --> E
        F -.-> A
    end

    A -->|"HTTP Requests using Fetch API"| G["Express Backend"]

    subgraph Backend ["Backend - Express.js"]
        G --> H["API Routes"]
        H --> H1["Authentication Routes"]
        H --> H2["Listing Routes"]
        H --> H3["Booking Routes"]
        H --> H4["Review Routes"]

        H1 --> I["Authentication Controller"]
        H2 --> J["Listing Controller"]
        H3 --> K["Booking Controller"]
        H4 --> L["Review Controller"]

        H3 --> M["JWT Protection Middleware"]
        H4 --> M
        H2 --> M
    end

    subgraph DataLayer ["Database Layer"]
        I --> N["Database Adapter - dbStore.js"]
        J --> N
        K --> N
        L --> N

        N --> O{"MONGO_URI Configured?"}
        O -->|"Yes"| P[("MongoDB via Mongoose")]
        O -->|"No"| Q[("Local JSON Database")]
    end
```

### Application Workflow

1. A guest or host interacts with the React frontend.
2. The frontend sends HTTP requests to the Express API using the Fetch API.
3. Express routes direct requests to their respective controllers.
4. Protected routes pass through JWT authentication middleware.
5. The middleware verifies the token and retrieves the authenticated user's information.
6. Controllers execute the requested operations and communicate with the database adapter.
7. The adapter uses MongoDB or the local JSON database, depending on the available configuration.
8. The backend returns the response to the frontend, where the interface updates accordingly.

---

## Project Structure

```text
TravelNest/
├── api/
│   └── index.js                  # Serverless API entry point
│
├── backend/
│   ├── config/
│   │   └── db.js                 # Database connection and fallback setup
│   │
│   ├── controllers/
│   │   ├── authController.js     # Registration and login logic
│   │   ├── listingController.js  # Property listing operations
│   │   ├── bookingController.js  # Booking management
│   │   └── reviewController.js   # Review operations
│   │
│   ├── data/
│   │   ├── defaultData.js        # Default application data
│   │   └── default_db.json       # Default JSON database data
│   │
│   ├── middleware/
│   │   └── authMiddleware.js     # JWT verification and role authorization
│   │
│   ├── models/
│   │   ├── dbStore.js            # Unified database adapter
│   │   └── mongooseModels.js     # Mongoose schemas and models
│   │
│   ├── routes/
│   │   ├── authRoutes.js         # Authentication endpoints
│   │   ├── listingRoutes.js      # Property endpoints
│   │   ├── bookingRoutes.js      # Booking endpoints
│   │   └── reviewRoutes.js       # Review endpoints
│   │
│   ├── scripts/
│   │   └── seed.js               # Demo database seeding
│   │
│   ├── .env.example              # Backend environment template
│   ├── server.js                 # Express application entry point
│   └── package.json
│
├── frontend/
│   ├── public/                   # Static assets
│   ├── src/
│   │   ├── assets/               # Frontend images and assets
│   │   ├── components/
│   │   │   ├── AuthModal.jsx     # Authentication modal
│   │   │   └── Navbar.jsx        # Navigation and search
│   │   │
│   │   ├── context/
│   │   │   └── AuthContext.jsx   # Authentication state management
│   │   │
│   │   ├── pages/
│   │   │   ├── Home.jsx          # Property discovery
│   │   │   ├── ListingDetail.jsx # Property details and booking
│   │   │   └── Dashboard.jsx     # Guest and host dashboard
│   │   │
│   │   ├── App.jsx               # Main application and view controller
│   │   ├── index.css             # Global styles
│   │   └── main.jsx              # React application entry point
│   │
│   ├── index.html
│   └── package.json
│
├── .gitignore
├── package.json                 # Root monorepo configuration
└── README.md
```

---

## Getting Started

Follow these steps to run TravelNest locally.

### Prerequisites

Make sure the following tools are installed:

- Node.js (v18 or higher recommended)
- npm (v9 or higher)
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Arnab066/TravelNest.git
cd TravelNest
```

### 2. Install Dependencies

Install the root, backend, and frontend dependencies using the provided installation script.

```bash
npm run install-all
```

### 3. Environment Configuration

Create a `.env` file inside the `backend/` directory.

```env
PORT=5000
JWT_SECRET=your_secure_jwt_secret

# Optional: Configure MongoDB Atlas
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/travelnest
```

**Database Configuration:**

- If `MONGO_URI` is configured and the connection succeeds, TravelNest uses MongoDB through Mongoose.
- If `MONGO_URI` is missing or the connection fails, the application falls back to its local JSON database.

For local development without MongoDB, you can omit `MONGO_URI`.

### 4. Seed the Database

To populate the database with demo users and sample property listings, run:

```bash
npm run seed --prefix backend
```

The seed script creates:

- One host account
- One guest account
- Six sample property listings

**Important:** When using MongoDB, the seed script deletes existing users, listings, bookings, and reviews before inserting the demo data. Do not run it against a database containing data you want to preserve.

### 5. Run the Application

Start the frontend and backend together from the project root:

```bash
npm run dev
```

The application will be available at:

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:5000 |
| Backend API Base | http://localhost:5000/api |

---

## REST API Overview

The backend exposes RESTful endpoints for authentication, property listings, bookings, and reviews.

| Module | Method | Endpoint | Access |
|---|---|---|---|
| Authentication | POST | `/api/auth/register` | Public |
| Authentication | POST | `/api/auth/login` | Public |
| Authentication | GET | `/api/auth/me` | Protected |
| Listings | GET | `/api/listings` | Public |
| Listings | GET | `/api/listings/:id` | Public |
| Listings | POST | `/api/listings` | Host |
| Listings | PUT | `/api/listings/:id` | Host |
| Listings | DELETE | `/api/listings/:id` | Host |
| Bookings | POST | `/api/bookings` | Protected |
| Bookings | GET | `/api/bookings` | Protected |
| Bookings | PATCH | `/api/bookings/:id/status` | Protected |
| Reviews | POST | `/api/reviews` | Protected |
| Reviews | GET | `/api/reviews/listing/:id` | Public |

Protected endpoints require a valid JWT in the request header:

```http
Authorization: Bearer <your_jwt_token>
```

Host-only listing operations additionally verify the user's role and listing ownership.

---

## Demo Credentials

Use the following accounts after running the database seed script.

### Host Account

| Field | Value |
|---|---|
| Email | `host@travelnest.com` |
| Password | `password123` |
| Role | Host |

### Guest Account

| Field | Value |
|---|---|
| Email | `guest@travelnest.com` |
| Password | `password123` |
| Role | Guest |

These are development credentials intended for testing. Do not use them in a production environment.

---

## Technical Highlights

### Authentication and Authorization

TravelNest uses JSON Web Tokens (JWT) to authenticate users.

- Passwords are hashed using bcryptjs.
- Successful registration and login return a JWT.
- The frontend stores the token in browser local storage.
- Protected API requests send the token through the Authorization header.
- Backend middleware verifies the token and attaches the authenticated user to the request.
- Role-based authorization restricts host-specific operations.

### Dual-Mode Database Architecture

The database adapter provides a common interface for working with two storage options.

**MongoDB Mode**

- Uses Mongoose models and schemas.
- Connects through the `MONGO_URI` environment variable.
- Supports persistent database storage.

**Local JSON Mode**

- Uses a JSON file for local data storage.
- Provides fallback functionality when MongoDB is not configured or cannot be reached.
- Implements database-like operations through the `dbStore.js` adapter.

This approach makes local development possible without requiring a MongoDB connection.

### Booking and Review Workflow

1. A guest selects a property and submits a booking request.
2. The backend creates the reservation with a pending status.
3. The host views incoming requests through the dashboard.
4. The host can confirm or reject a reservation.
5. The guest or host can cancel a reservation.
6. A guest with a confirmed reservation can submit a rating and written review.

---

## Future Improvements

Potential improvements for future versions include:

- Integrate a payment gateway for online reservations.
- Add date-based property availability and booking conflict prevention.
- Introduce image upload and cloud-based image storage.
- Add pagination and advanced property filtering.
- Improve booking validation and reservation lifecycle management.
- Add automated tests for API endpoints and authentication.
- Introduce more granular host and guest authorization.
- Add deployment monitoring and production-ready security configurations.

---

**[Live Demo](YOUR_DEPLOYED_URL)** | **[GitHub Repository](https://github.com/Arnab066/TravelNest)**

---

## License

This project is developed for educational and portfolio purposes. Add a formal license file if you intend to distribute it under a specific open-source license.
