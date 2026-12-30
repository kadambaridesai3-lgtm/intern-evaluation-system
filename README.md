# Intern Evaluation System

A full-stack intern evaluation and guide-matching system for Tata Motors' Pimpri Plant HR Department. The project includes intern management, guide assignment and matching, project reviews, smart-card attendance, guide feedback, attendance evaluation, and final internship evaluation.

## Features

- Centralized intern and guide management
- Automated guide matching and waitlist handling
- Project review scoring and leaderboards
- Smart-card attendance imports and evaluation
- Guide feedback and final internship evaluation
- Reports, breakdown views, exports, and upload history
- Responsive desktop and mobile interface
- Authenticated sessions with Admin, HR, Faculty, and Guide roles

## Technology Stack

- Frontend: React 18, TypeScript, Vite, Tailwind CSS
- Backend: Node.js, Express, TypeScript
- Database: PostgreSQL through Prisma ORM
- Hosting: Vercel or Render
- Data imports/exports: ExcelJS and XLSX

## Project Structure

```text
client/src/       React frontend
server/src/       Express API and services
prisma/schema.prisma  PostgreSQL data model
api/index.ts      Vercel serverless API entry point
vercel.json       Vercel deployment configuration
DEPLOYMENT_READY.md  Production deployment guide
```

## Local Installation

```bash
npm install
cp .env.example .env
npm run setup
npm run dev
```

The frontend runs on `http://localhost:3002` by default and the backend on `http://localhost:3001`.

## Environment Variables

Copy `.env.example` to `.env` and configure:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require"
PORT=3001
SESSION_SECRET="replace-with-a-long-random-secret"
CORS_ORIGIN="http://localhost:3002"
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="replace-with-a-strong-password"
BOOTSTRAP_SECRET="replace-with-a-random-bootstrap-secret"
```

Never commit `.env` or real database credentials.

## Production Deployment

1. Create a managed PostgreSQL database.
2. Deploy the project to Vercel or Render.
3. Add the environment variables above to the hosting platform.
4. Run `npm run deploy:database` against the production database.
5. Create the initial administrator using the secure bootstrap endpoint.
6. Use the platform-generated HTTPS URL as the common public URL.

See `DEPLOYMENT_READY.md` for detailed steps.

---

## Legacy Quick Reference

### Tata Motors — Intern Guide Matching System
### Pimpri Plant · HR Department

Internal web application for HR staff to manage intern–guide placements with automated matching.

---

## Prerequisites

| Tool | Version |
|------|---------|
| Node.js | 18+ |
| npm | 9+ (workspaces support) |
| PostgreSQL | 14+ |

---

## Quick Start

### 1. Clone / navigate to the Project root

```bash
cd "TATA/HR software"
```

### 2. Create the PostgreSQL database

```sql
CREATE DATABASE intern_guide_db;
```

### 3. Configure environment

Edit `.env` in the Project root (already created):

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/intern_guide_db"
```

Adjust the username/password to match your local PostgreSQL setup.

### 4. Install all dependencies

```bash
npm install
```

### 5. Run database migrations

```bash
npm run db:migrate
```

### 6. Generate Prisma client

```bash
npm run db:generate
```

### 7. Seed the database

```bash
npm run db:seed
```

This creates:
- **80 guides** across Manufacturing, R&D, Quality, IT, HR, Design, Testing, Logistics
- **15 interns** in various statuses (complete, Matched, Applied, Waitlisted, Allotted)
- **Match logs** with realistic scores

### 8. Start development servers

```bash
npm run dev
```

This starts both servers concurrently:
- **Backend**: http://localhost:3001
- **Frontend**: http://localhost:5173

Open http://localhost:5173 in your browser.

### 9. Run on a single port (production-style)

Build the client, generate Prisma, and run only the backend server:

```bash
npm run start:single
```

This serves the built frontend from Express on the same backend port:
- **Single URL**: http://localhost:3001

You can also use `npm start` after `npm install`; the root `prestart` hook will build both workspaces automatically before launching the server.

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/dashboard` | Summary stats |
| `GET` | `/api/interns` | List interns (filter: status, intern_type, branch, search) |
| `POST` | `/api/interns` | Create intern + auto-run matching |
| `GET` | `/api/interns/:id` | Intern detail with match logs |
| `PATCH` | `/api/interns/:id/confirm` | HR confirms match → complete |
| `PATCH` | `/api/interns/:id/Allotted` | Mark Allotted, free slot, re-run waitlist |
| `GET` | `/api/guides` | List all guides with capacity |
| `POST` | `/api/guides` | Create guide |
| `GET` | `/api/guides/:id` | Guide detail with intern lists |
| `PUT` | `/api/guides/:id` | Update guide |
| `GET` | `/api/match/:internId` | Top 5 ranked guide matches for an intern |
| `POST` | `/api/match/run` | Re-run matching for all Waitlisted interns |

---

## Matching Algorithm

Scores each available guide against an intern on three dimensions:

| Factor | Weight | Calculation |
|--------|--------|-------------|
| Skill Overlap | 40% | matched_skills / total_guide_required_skills |
| Domain Alignment | 40% | 1.0 (exact), 0.5 (partial), 0.0 (none) |
| CGPA | 20% | cgpa / 10 |

Tie-breaking: fewer current interns wins.

---

## Intern Status Flow

```
Applied
  └─ (matching runs on submit)
       ├─ Matched      ← guide has capacity
       │    └─ HR confirms → complete → HR marks Allotted → Allotted
       └─ Waitlisted   ← all guides full
            └─ slot opens → re-run → Matched (flagged to HR)
```

---

## Re-seeding

```bash
npm run db:reset   # drops + re-migrates + prompts to re-seed
# or
npm run db:seed    # only works on an already-migrated database
```

## Importing Interns from CSV or Excel

On the Interns page, use **Download Template** to get a CSV file with example data and the correct column names.

Supported columns:

- `full_name`
- `email`
- `phone`
- `intern_type`
- `college`
- `branch`
- `graduation_year`
- `cgpa`
- `skills`
- `preferred_domain`
- `start_date`
- `duration_months`

Notes:

- `skills` should be comma-separated in a single cell.
- The upload button accepts `.csv` and `.xlsx` files.
- After upload, the app shows a results page with created IDs and any row-level errors.
