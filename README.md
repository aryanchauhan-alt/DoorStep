# ServiNest — On-Demand Home Services Marketplace

A full-stack marketplace platform where customers book home services (cleaning, plumbing, electricians, etc.) and service providers manage their bookings — built with Spring Boot, Next.js, PostgreSQL, and Redis.

---

## Tech Stack

**Backend**
- Java 17 + Spring Boot 4.0
- Spring Security + JWT (access + refresh tokens)
- Spring Data JPA + PostgreSQL
- Redis (refresh token store, caching)
- WebSocket (real-time booking updates)
- Swagger / OpenAPI 3 (auto-generated API docs)
- Maven + Docker

**Frontend**
- Next.js 16 + React 19 (App Router)
- TypeScript
- Tailwind CSS v4
- Framer Motion (animations)
- Google OAuth 2.0 (`@react-oauth/google`)

**Infrastructure**
- Docker + Docker Compose (single command local setup)
- 4 services: PostgreSQL, Redis, Spring Boot backend, Next.js frontend

---

## Features

### Authentication
- Email/password registration for customers and providers
- Google Sign-In (OAuth 2.0)
- JWT-based auth (15-min access token + 7-day refresh token)
- Role-based access control: `CUSTOMER`, `PROVIDER`, `ADMIN`

### Customer
- Browse and search the service catalog with category filters
- Book a service — pick date, time, and address
- View all bookings with live status tracking
- Payment integration (Razorpay)

### Provider
- Provider dashboard with earnings summary
- Accept, start, and complete bookings
- Provider availability slot management
- KYC status tracking

### General
- Paginated API responses
- Global exception handling with clean error responses
- CORS configured for frontend origin

---

## Project Structure

```
├── backend/                  # Spring Boot application
│   ├── src/main/java/com/urbancompany/marketplace/
│   │   ├── config/           # Security, CORS, WebSocket, Swagger config
│   │   ├── controller/       # REST controllers (Auth, Booking, Catalog)
│   │   ├── dto/              # Request/Response DTOs
│   │   ├── entity/           # JPA entities (User, Provider, Booking, ...)
│   │   ├── repository/       # Spring Data JPA repositories
│   │   ├── security/         # JWT filter, UserDetails, token utils
│   │   └── service/          # Business logic
│   └── Dockerfile
├── frontend/                 # Next.js application
│   ├── src/app/
│   │   ├── page.tsx          # Home page
│   │   ├── login/            # Login + Google Sign-In
│   │   ├── services/         # Service catalog
│   │   ├── booking/[id]/     # Booking flow
│   │   ├── customer/dashboard/
│   │   └── provider/dashboard/
│   ├── src/components/       # Navbar, GoogleOAuthWrapper
│   ├── src/lib/api.ts        # Axios API client
│   └── Dockerfile
├── docker-compose.yml        # Full local stack
└── .env                      # Environment variables (not committed)
```

---

## Running Locally

**Prerequisites:** Docker Desktop

```bash
# 1. Clone the repo
git clone https://github.com/<your-username>/<repo-name>.git
cd <repo-name>

# 2. Create environment file
cp .env.example .env
# Edit .env and fill in NEXT_PUBLIC_GOOGLE_CLIENT_ID (optional for basic usage)

# 3. Start everything
docker compose up --build
```

| Service    | URL                                      |
|------------|------------------------------------------|
| Frontend   | http://localhost:3000                    |
| Backend    | http://localhost:8081                    |
| Swagger UI | http://localhost:8081/swagger-ui.html    |
| PostgreSQL | localhost:5433                           |

---

## API Overview

All endpoints are documented interactively at **`/swagger-ui.html`**.

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/v1/auth/register/customer` | Public | Register as customer |
| POST | `/api/v1/auth/register/provider` | Public | Register as provider |
| POST | `/api/v1/auth/login` | Public | Login, get JWT |
| POST | `/api/v1/auth/oauth/google` | Public | Google Sign-In |
| POST | `/api/v1/auth/refresh` | Public | Refresh access token |
| GET | `/api/v1/bookings` | CUSTOMER | Get my bookings |
| POST | `/api/v1/bookings` | CUSTOMER | Create booking |
| GET | `/api/v1/bookings/provider` | PROVIDER | Provider bookings |
| PATCH | `/api/v1/bookings/{id}/status` | PROVIDER | Update booking status |
| GET | `/api/v1/catalog/services` | Public | Browse services |

---

## Environment Variables

Create a `.env` file at the project root:

```env
# Google OAuth (https://console.cloud.google.com)
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com

# Razorpay (https://dashboard.razorpay.com)
RAZORPAY_KEY_ID=rzp_test_xxxx
RAZORPAY_KEY_SECRET=your_secret

# Optional: email notifications
MAIL_USERNAME=your@gmail.com
MAIL_PASSWORD=your_app_password
```

---

## Database Schema (Key Tables)

```
users           — id (UUID), email, password_hash, role, is_verified
providers       — id, user_id (FK), business_name, kyc_status, location
bookings        — id, customer_id, provider_id, service_id, status, scheduled_start
marketplace_services — id, name, category, base_price, description
payments        — id, booking_id, amount, razorpay_order_id, status
reviews         — id, booking_id, rating, comment
```

---

## License

MIT
