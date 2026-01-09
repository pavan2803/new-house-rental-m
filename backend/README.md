# House Rental Backend - Node.js + MongoDB

Complete RESTful API backend for the House Rental & Tenant Management System.

## Features

- **Authentication**: JWT-based auth with role-based access (owner/tenant/admin)
- **Properties**: CRUD operations with search, filters, and pagination
- **Bookings**: Request, approve/reject, cancel bookings
- **Payments**: Payment processing with status tracking
- **Reviews**: Property reviews with rating system

## Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: express-validator

## Project Structure

```
backend/
├── src/
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── booking.controller.ts
│   │   ├── payment.controller.ts
│   │   ├── property.controller.ts
│   │   └── review.controller.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   ├── error.middleware.ts
│   │   └── validation.middleware.ts
│   ├── models/
│   │   ├── Booking.model.ts
│   │   ├── Payment.model.ts
│   │   ├── Property.model.ts
│   │   ├── Review.model.ts
│   │   └── User.model.ts
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   ├── booking.routes.ts
│   │   ├── payment.routes.ts
│   │   ├── property.routes.ts
│   │   └── review.routes.ts
│   └── server.ts
├── .env.example
├── package.json
├── tsconfig.json
└── README.md
```

## Setup Instructions

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env` and update the values:

```bash
cp .env.example .env
```

Required environment variables:
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT signing
- `PORT` - Server port (default: 5000)
- `CLIENT_URL` - Frontend URL for CORS

### 3. Start MongoDB

Make sure MongoDB is running locally or provide a remote connection string.

### 4. Run the Server

Development mode:
```bash
npm run dev
```

Production build:
```bash
npm run build
npm start
```

## API Endpoints

### Authentication
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/auth/register` | Register new user | Public |
| POST | `/api/auth/login` | Login user | Public |
| GET | `/api/auth/me` | Get current user | Private |
| PUT | `/api/auth/me` | Update profile | Private |

### Properties
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/properties` | Get all properties | Public |
| GET | `/api/properties/:id` | Get single property | Public |
| GET | `/api/properties/owner/me` | Get owner's properties | Owner |
| POST | `/api/properties` | Create property | Owner |
| PUT | `/api/properties/:id` | Update property | Owner |
| DELETE | `/api/properties/:id` | Delete property | Owner |

### Bookings
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/bookings` | Create booking | Tenant |
| GET | `/api/bookings/tenant/me` | Get tenant's bookings | Tenant |
| GET | `/api/bookings/owner/me` | Get owner's bookings | Owner |
| GET | `/api/bookings/:id` | Get single booking | Private |
| PUT | `/api/bookings/:id/status` | Update booking status | Owner |
| DELETE | `/api/bookings/:id` | Cancel booking | Tenant |

### Payments
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/payments` | Create payment | Tenant |
| PUT | `/api/payments/:id/process` | Process payment | Tenant |
| GET | `/api/payments/tenant/me` | Get tenant's payments | Tenant |
| GET | `/api/payments/owner/me` | Get owner's payments | Owner |
| GET | `/api/payments/:id` | Get single payment | Private |
| PUT | `/api/payments/:id/refund` | Refund payment | Owner |

### Reviews
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/reviews` | Create review | Tenant |
| GET | `/api/reviews/property/:id` | Get property reviews | Public |
| GET | `/api/reviews/tenant/me` | Get tenant's reviews | Tenant |
| GET | `/api/reviews/:id` | Get single review | Private |
| PUT | `/api/reviews/:id` | Update review | Tenant |
| DELETE | `/api/reviews/:id` | Delete review | Tenant |

## Query Parameters (Properties)

| Parameter | Type | Description |
|-----------|------|-------------|
| `location` | string | Filter by city/location |
| `minRent` | number | Minimum rent amount |
| `maxRent` | number | Maximum rent amount |
| `bedrooms` | number | Minimum bedrooms |
| `amenities` | string | Comma-separated amenities |
| `page` | number | Page number (default: 1) |
| `limit` | number | Items per page (default: 10) |

## Database Models

### User
- `name`, `email`, `password`, `role`, `phone`, `avatar`

### Property
- `ownerId`, `title`, `description`, `rent`, `location`, `address`
- `bedrooms`, `bathrooms`, `area`, `amenities`, `photos`, `isAvailable`

### Booking
- `propertyId`, `tenantId`, `status`, `message`
- `moveInDate`, `duration`, `requestTime`, `responseTime`, `ownerNotes`

### Payment
- `bookingId`, `tenantId`, `ownerId`, `amount`, `paymentMethod`
- `status` (pending/completed/failed/refunded), `transactionId`, `paidAt`

### Review
- `propertyId`, `tenantId`, `bookingId`, `rating`, `comment`

## Error Handling

All errors return consistent JSON responses:
```json
{
  "status": "error",
  "message": "Error description"
}
```

## Security Features

- Password hashing with bcrypt (12 salt rounds)
- JWT authentication with expiry
- Role-based access control (owner/tenant/admin)
- Input validation and sanitization
- CORS configuration
- MongoDB injection prevention
