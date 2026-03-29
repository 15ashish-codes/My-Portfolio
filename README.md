# Portfolio Backend — Contact Form API

A production-ready Express + PostgreSQL backend for the portfolio contact form.
Includes rate limiting, input validation, SQL-injection-safe ORM queries, and an admin API.

---

## Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 18+ |
| Framework | Express 4 |
| Database | PostgreSQL 14+ |
| ORM | Sequelize 6 (parameterised queries — SQL injection safe) |
| Validation | express-validator |
| Rate Limiting | express-rate-limit |
| Security | Helmet, CORS |

---

## Folder Structure

```
portfolio-backend/
├── server.js                  ← Entry point — boots Express & DB
├── package.json
├── .env.example               ← Copy to .env and fill in values
├── schema.sql                 ← Raw SQL for reference
│
├── config/
│   ├── database.js            ← Sequelize connection pool
│   └── initDb.js              ← One-time DB table creation script
│
├── models/
│   └── ContactMessage.js      ← Sequelize model (maps to contact_messages)
│
├── controllers/
│   └── contactController.js   ← Business logic for all endpoints
│
├── routes/
│   └── contact.js             ← Route definitions + middleware stacking
│
└── middleware/
    ├── rateLimiter.js          ← express-rate-limit profiles
    ├── validators.js           ← express-validator chains
    └── adminAuth.js            ← Bearer-token guard for admin routes
```

---

## Local Setup (5 minutes)

### Prerequisites
- Node.js 18+  →  https://nodejs.org
- PostgreSQL 14+  →  https://postgresql.org/download
- A terminal

### 1 — Clone / copy the backend folder

```bash
cd portfolio-backend
```

### 2 — Install dependencies

```bash
npm install
```

### 3 — Create the PostgreSQL database

```bash
psql -U postgres
```

Inside psql:
```sql
CREATE DATABASE portfolio_db;
\q
```

### 4 — Configure environment variables

```bash
cp .env.example .env
```

Open `.env` and fill in your values:

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=portfolio_db
DB_USER=postgres
DB_PASSWORD=your_password_here

CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:5500

ADMIN_SECRET_KEY=pick_a_long_random_string_here

RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=10
```

### 5 — Initialise the database table

```bash
npm run db:init
```

You should see:
```
✅  PostgreSQL connected.
✅  Table "contact_messages" is ready.
📊  Existing messages in table: 0
🚀  Database initialisation complete!
```

### 6 — Start the development server

```bash
npm run dev
```

Server starts at **http://localhost:5000**

---

## API Reference

### POST /api/contact  *(Public)*

Submit a new contact message.

**Request body (JSON):**
```json
{
  "name":    "Jane Doe",
  "email":   "jane@example.com",
  "subject": "Project inquiry",
  "message": "Hi, I'd love to discuss a project with you!"
}
```

**Success response (201):**
```json
{
  "success": true,
  "message": "Thank you! Your message has been received.",
  "data": {
    "id": 42,
    "created_at": "2025-01-15T10:23:00.000Z"
  }
}
```

**Validation error (422):**
```json
{
  "success": false,
  "error":   "Validation failed. Please check your input.",
  "fields": [
    { "field": "email",   "message": "Must be a valid email address." },
    { "field": "message", "message": "Message must be between 10 and 10,000 characters." }
  ]
}
```

**Rate limit (429):**
```json
{
  "success": false,
  "error": "Too many submissions from this IP address. Please wait a few minutes."
}
```

---

### GET /api/contact/messages  *(Admin)*

List all messages with pagination.

**Headers:**
```
Authorization: Bearer <ADMIN_SECRET_KEY>
```

**Query params:**
| Param | Default | Max |
|---|---|---|
| page | 1 | — |
| limit | 20 | 100 |

**Example:**
```
GET /api/contact/messages?page=1&limit=10
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "messages": [
      {
        "id": 42,
        "name": "Jane Doe",
        "email": "jane@example.com",
        "subject": "Project inquiry",
        "message": "Hi, I'd love to discuss...",
        "created_at": "2025-01-15T10:23:00.000Z"
      }
    ],
    "pagination": {
      "total":       42,
      "page":        1,
      "limit":       10,
      "totalPages":  5,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  }
}
```

---

### GET /api/contact/messages/:id  *(Admin)*

Fetch a single message.

```
GET /api/contact/messages/42
Authorization: Bearer <ADMIN_SECRET_KEY>
```

---

### DELETE /api/contact/messages/:id  *(Admin)*

Permanently delete a message.

```
DELETE /api/contact/messages/42
Authorization: Bearer <ADMIN_SECRET_KEY>
```

---

## Connecting the Frontend

In `portfolio.html`, find this line near the top of the `<script>`:

```js
const API_BASE = 'http://localhost:5000';
```

Change it to your deployed backend URL before going live:

```js
const API_BASE = 'https://your-api.railway.app';
```

Or set it dynamically at runtime by adding this to your HTML `<head>`:

```html
<script>
  window.PORTFOLIO_API_URL = 'https://your-api.railway.app';
</script>
```

---

## Security Notes

| Threat | Mitigation |
|---|---|
| SQL injection | Sequelize ORM uses parameterised queries for every DB call |
| XSS in stored data | express-validator `.trim().escape()` on all text inputs |
| Brute force / spam | express-rate-limit: 10 submissions per 15 min per IP |
| Sensitive headers | Helmet sets X-Frame-Options, CSP, HSTS, etc. |
| Credential exposure | All secrets in .env; .env is git-ignored |
| Oversized payloads | Express body parser capped at 16 KB |
| Admin endpoint scraping | adminLimiter + Bearer token authentication |

---

## Deployment

### Railway (recommended — free tier available)

```bash
# Install Railway CLI
npm install -g @railway/cli

railway login
railway init
railway add postgresql          # provisions a managed PostgreSQL instance
railway up                      # deploys server.js

# Set environment variables in Railway dashboard
# Railway auto-injects DATABASE_URL — update database.js to use it if needed
```

### Render

1. New → Web Service → connect your GitHub repo
2. Build command: `npm install`
3. Start command: `npm start`
4. Add a PostgreSQL database under Resources
5. Copy the internal DB URL into your environment variables

### Heroku

```bash
heroku create your-portfolio-api
heroku addons:create heroku-postgresql:mini
heroku config:set NODE_ENV=production
heroku config:set ADMIN_SECRET_KEY=your_key
heroku config:set CORS_ORIGINS=https://your-portfolio.netlify.app
git push heroku main
heroku run npm run db:init
```

### Environment variables to set in production

```
NODE_ENV=production
PORT=5000  (or leave unset — most platforms set PORT automatically)
DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD
CORS_ORIGINS=https://your-portfolio-domain.com
ADMIN_SECRET_KEY=<long random string>
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=10
```

---

## Testing the API with curl

```bash
# Submit a message
curl -X POST http://localhost:5000/api/contact \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","message":"Hello from curl! This is a test message."}'

# List messages (admin)
curl http://localhost:5000/api/contact/messages \
  -H "Authorization: Bearer your_admin_key_here"

# Delete message #1 (admin)
curl -X DELETE http://localhost:5000/api/contact/messages/1 \
  -H "Authorization: Bearer your_admin_key_here"

# Health check
curl http://localhost:5000/health
```

---

## Customisation

**Change the rate limit** — edit `.env`:
```
RATE_LIMIT_WINDOW_MS=600000   # 10 minutes
RATE_LIMIT_MAX=5              # 5 submissions per window
```

**Add email notifications** — install nodemailer and call it inside `contactController.js` after `ContactMessage.create(...)`.

**Switch to MySQL** — change `dialect: 'postgres'` to `dialect: 'mysql'` in `config/database.js` and replace the `pg` dependency with `mysql2`.
