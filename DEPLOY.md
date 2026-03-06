# Urban Company — Deployment & API Keys Guide

## Before You Deploy: All API Keys Required

---

## 1. Razorpay (Payments — INR)

**Create account:** https://dashboard.razorpay.com/

| Key | Where to find |
|-----|---------------|
| `RAZORPAY_KEY_ID` | Razorpay Dashboard → Settings → API Keys → Generate Key |
| `RAZORPAY_KEY_SECRET` | Same page (download once) |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Same as `RAZORPAY_KEY_ID` (public frontend key) |

> Use `rzp_test_xxx` keys for testing. Switch to `rzp_live_xxx` before going live.

---

## 2. Google OAuth (Sign In with Google)

**Create project:** https://console.cloud.google.com/

Steps:
1. Create a new project → **APIs & Services → OAuth 2.0 → Create Credentials**
2. Application type: **Web Application**
3. Authorized JavaScript origins: `http://localhost:3000` (development) + `https://your-domain.com` (production)
4. Authorized redirect URIs: `http://localhost:3000` + `https://your-domain.com`

| Key | Where to find |
|-----|---------------|
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | **Client ID** shown on credentials page |
| *(no secret needed in frontend)* | Google OAuth flow is client-side only |

---

## 3. JWT Secret

Generate a strong 256-bit secret:
```bash
openssl rand -hex 32
```

| Key | Value |
|-----|-------|
| `JWT_SECRET` | Output of command above |

---

## 4. Email (Optional — for notifications)

Use **Gmail** with App Password:
1. Gmail → Settings → Security → 2-Step Verification → App passwords
2. Create app password for "Mail"

| Key | Value |
|-----|-------|
| `MAIL_USERNAME` | your.email@gmail.com |
| `MAIL_PASSWORD` | 16-char app password (NOT your Gmail password) |

---

## 5. Environment Files

### Backend: `/backend/.env` (or update `docker-compose.yml`)

```env
# Database (already in Docker — only change if using cloud DB)
DB_URL=jdbc:postgresql://uc-postgres:5432/urbancompany
DB_USERNAME=ucuser
DB_PASSWORD=ucpass123

# JWT
JWT_SECRET=<output of openssl rand -hex 32>
JWT_EXPIRATION=900000      # 15 minutes in ms
JWT_REFRESH_EXPIRATION=604800000  # 7 days in ms

# Razorpay
RAZORPAY_KEY_ID=rzp_test_xxx
RAZORPAY_KEY_SECRET=xxx

# Email (optional)
MAIL_USERNAME=you@gmail.com
MAIL_PASSWORD=your-app-password
```

### Frontend: `/frontend/.env.local` (create this file)

```env
NEXT_PUBLIC_API_URL=http://localhost:8081/api
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_xxx
NEXT_PUBLIC_GOOGLE_CLIENT_ID=xxxx.apps.googleusercontent.com
```

---

## 6. Local Development

```bash
# Start all services (backend + postgres + redis + frontend)
cd "urban company"
docker-compose up --build

# Frontend only (faster for UI changes)
cd frontend
npm run dev
```

- Frontend: http://localhost:3000
- Backend: http://localhost:8081
- Swagger UI: http://localhost:8081/swagger-ui.html

---

## 7. Production Deployment

### Option A: Vercel (Frontend) + Railway (Backend) — Recommended

**Backend on Railway:**
1. Go to https://railway.app → New Project → Deploy from GitHub → select repo
2. Set root directory to `/backend`
3. Add all env variables from section 5 above
4. Railway auto-detects the Dockerfile — done!

**Database on Railway:**
- Add a PostgreSQL plugin in Railway (free tier: 500MB)
- Copy the `DATABASE_URL` it gives you — replace `DB_URL` with it

**Redis on Upstash:**
1. https://upstash.com → Create Redis database (free)
2. Copy the Redis URL → add as `REDIS_URL` env variable

**Frontend on Vercel:**
1. https://vercel.com → New Project → Import from GitHub
2. Root directory: `frontend`
3. Add env variables (section 5 frontend block)
4. Deploy!

### Option B: Single VPS (DigitalOcean / AWS EC2)

```bash
# On your server
git clone https://github.com/yourusername/urban-company.git
cd urban-company

# Create .env file with all keys
cp docker-compose.yml docker-compose.prod.yml
# Edit docker-compose.prod.yml to use your env vars

docker-compose -f docker-compose.prod.yml up -d

# Set up Nginx reverse proxy:
# - / → port 3000 (Next.js)
# - /api → port 8081 (Spring Boot)
```

---

## 8. Go-Live Checklist

- [ ] Switch Razorpay keys to `rzp_live_` (requires KYC on Razorpay)
- [ ] Set `NEXT_PUBLIC_API_URL` to production backend URL
- [ ] Add production domain to Google OAuth authorized origins
- [ ] Enable HTTPS (SSL) on your domain
- [ ] Change `JWT_SECRET` to a unique production value
- [ ] Test a full booking flow end-to-end on production

---

## 9. Summary of All Keys

| Key | Platform | Required? |
|-----|----------|-----------|
| `RAZORPAY_KEY_ID` | Razorpay | ✅ Yes |
| `RAZORPAY_KEY_SECRET` | Razorpay | ✅ Yes |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Razorpay | ✅ Yes |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google Cloud | ✅ Yes (for Google Sign-In) |
| `JWT_SECRET` | Generate yourself | ✅ Yes |
| `MAIL_USERNAME` | Gmail | Optional |
| `MAIL_PASSWORD` | Gmail App Password | Optional |
| `DB_URL` / `DB_USERNAME` / `DB_PASSWORD` | Your database | ✅ Yes |
