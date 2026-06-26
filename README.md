# OpenLoop — Deferred Attention System

> "I don't need this right now, but I don't want to lose it."

OpenLoop lets you safely close browser tabs by capturing URLs with mandatory context ("*why* am I saving this?") and reminding you later via desktop notifications and a floating widget.

---

## Monorepo Structure

```
openloop/
├── apps/
│   ├── api/               ← Express + SQLite backend  ✅ Phase 1
│   ├── dashboard/         ← React + Vite frontend     (Phase 2)
│   ├── extension/         ← Chrome Extension MV3      (Phase 3)
│   └── desktop-widget/    ← Electron floating widget  (Phase 4)
├── packages/
│   └── shared-types/      ← Shared TypeScript types   ✅ Phase 1
└── package.json           ← npm workspaces root
```

---

## Phase 1: API Setup

### Prerequisites
- Node.js 22+ (uses built-in `node:sqlite`)
- npm 9+

### Quick Start

```bash
# 1. Install all dependencies
npm install

# 2. Start the API (auto-creates DB + seeds defaults on first run)
npm run dev:api

# API is live at http://localhost:4000
```

### Environment Variables

```bash
# apps/api/.env
DATABASE_URL="file:./dev.db"   # SQLite file path
PORT=4000
NODE_ENV=development
```

---

## API Reference

Base URL: `http://localhost:4000`

### Resources

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/resources` | List all resources (filterable) |
| `GET` | `/resources/due` | Resources with past-due reminders |
| `GET` | `/resources/:id` | Get single resource |
| `POST` | `/resources` | Create resource (capture a link) |
| `PUT` | `/resources/:id` | Update resource |
| `DELETE` | `/resources/:id` | Delete resource |
| `POST` | `/resources/:id/snooze` | Snooze reminder |
| `POST` | `/resources/:id/complete` | Mark complete + reflection |

### Query Params for `GET /resources`

| Param | Values | Default |
|-------|--------|---------|
| `status` | `pending` \| `snoozed` \| `completed` | all |
| `category` | any string | all |
| `search` | free text (searches title, context, url) | — |
| `sortBy` | `createdAt` \| `reminderAt` \| `category` | `createdAt` |
| `sortOrder` | `asc` \| `desc` | `desc` |

### Request Bodies

**POST /resources**
```json
{
  "url": "https://kafka.apache.org/documentation/",
  "title": "Apache Kafka Docs",
  "favicon": "https://kafka.apache.org/favicon.ico",
  "context": "Need for system design interview at Flipkart next week",
  "category": "Interview Prep",
  "reminderAt": "2026-06-26T09:00:00.000Z"
}
```
> `context` is **required** and must be ≥ 5 characters.

**POST /resources/:id/snooze**
```json
{ "snoozeUntil": "2026-06-27T09:00:00.000Z" }
```

**POST /resources/:id/complete**
```json
{
  "outcome": "learned_something",
  "note": "Great breakdown of consumer group rebalancing"
}
```
Outcome values: `learned_something` | `already_knew` | `not_useful` | `need_to_revisit`

### Response Envelope

All responses follow:
```json
{ "success": true, "data": { ... } }
{ "success": false, "error": "...", "details": { ... } }
```

---

## Database Schema

```sql
Resource (
  id TEXT PRIMARY KEY,          -- cuid
  url TEXT NOT NULL,
  title TEXT NOT NULL,
  favicon TEXT,
  context TEXT NOT NULL,        -- WHY the user saved this
  category TEXT NOT NULL,
  status TEXT NOT NULL,         -- pending | snoozed | completed
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL,
  reminderAt TEXT,              -- ISO 8601
  completedAt TEXT,
  completionOutcome TEXT,       -- learned_something | already_knew | not_useful | need_to_revisit
  completionNote TEXT
)

Category (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  isDefault INTEGER NOT NULL,
  createdAt TEXT NOT NULL
)
```

Default categories: Learning, Job Search, Interview Prep, Side Projects, Work, Research, Random Rabbit Hole.

---

## Note on Prisma

`prisma/schema.prisma` is included for reference and future use.
In this environment, the API uses Node.js 22's built-in `node:sqlite` module directly.
To switch to Prisma locally:
1. Run `npm run db:migrate` inside `apps/api/`
2. Replace `src/lib/db.ts` usage with `src/lib/prisma.ts`
