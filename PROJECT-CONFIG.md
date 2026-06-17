# 🎯 Project Configuration & Standards

**Property Manager** - Complete Property Management & Booking Platform

## 📌 Project Metadata

```json
{
  "name": "property-manager",
  "description": "Complete property management platform with calendar sync, booking management, and owner management",
  "version": "1.0.0",
  "repository": "https://github.com/yourorg/property-manager",
  "license": "MIT",
  "author": "Development Team",
  "engines": {
    "node": ">=18.0.0",
    "pnpm": "10.30.3"
  }
}
```

## 🏗️ Project Structure Overview

```
property-manager/
├── 📂 apps/                          # Frontend applications
│   └── 📂 web/                       # Next.js 16 application
│       ├── src/app/                  # App Router pages
│       ├── src/lib/                  # Utilities and API client
│       ├── public/                   # Static assets
│       ├── package.json
│       ├── next.config.ts
│       ├── tsconfig.json
│       └── tailwind.config.ts
│
├── 📂 packages/                      # Shared packages
│   ├── 📂 core/                      # Core utilities & database
│   │   ├── prisma/
│   │   │   ├── schema.prisma         # ⭐ Database schema definition
│   │   │   ├── seed.ts               # Initial data seeding
│   │   │   └── migrations/           # Database migrations
│   │   └── src/
│   │       ├── types/                # Shared TypeScript types
│   │       ├── utils/                # Utility functions
│   │       └── validators/           # Zod validation schemas
│   ├── 📂 sync-engine/               # iCal/Calendar sync
│   │   └── src/
│   │       ├── syncService.ts        # Main orchestrator
│   │       └── providers/            # iCal/Booking providers
│   └── 📂 platform-integrations/     # External platform adapters
│       └── src/booking/              # Booking.com, Airbnb adapters
│
├── 📂 services/                      # Backend services
│   ├── 📂 api-gateway/               # ⭐ Main Express API
│   │   ├── src/
│   │   │   ├── index.ts              # Server setup
│   │   │   ├── routes/               # Endpoint handlers
│   │   │   ├── services/             # Business logic
│   │   │   └── middleware/           # Auth, error handling
│   │   ├── tsconfig.json
│   │   ├── package.json
│   │   └── dist/                     # Compiled output
│   └── 📂 sync-worker/               # Background job processor
│       └── src/
│
├── 📄 docker-compose.yml             # PostgreSQL + Redis setup
├── 📄 pnpm-workspace.yaml            # Monorepo configuration
├── 📄 turbo.json                     # Build orchestration
├── 📄 package.json                   # Root dependencies
│
├── 📄 README.md                      # 📖 Complete developer guide
├── 📄 DEVELOPMENT.md                 # 🛠️ Development guidelines
├── 📄 QUICKSTART.md                  # ⚡ Quick reference commands
├── 📄 PROJECT-CONFIG.md              # 📋 This file
│
├── 📜 setup-and-run.ps1              # 🚀 One-click startup script
└── 📄 .env.example                   # Environment template
```

---

## 🎨 Technology Stack

### Frontend Layer
```
Framework:    Next.js 16.2.3 (React 19.2.4)
Styling:      TailwindCSS 4.0
State:        React Query v3
Forms:        React Hook Form + Zod
Runtime:      TypeScript 5.x
PWA:          next-pwa
```

### Backend Layer
```
Runtime:      Node.js 22.x
Framework:    Express 4.22
Database:     PostgreSQL 15 + Prisma ORM 5.22
Cache:        Redis 7
Auth:         JWT (jsonwebtoken 9.x)
Validation:   Zod type-safe schemas
```

### Infrastructure
```
Containerization:  Docker + Docker Compose
Monorepo:          pnpm workspaces
Build System:      Turbo
Package Manager:   pnpm 10.30.3
```

---

## 🚀 Startup Methods

### Method 1: Automatic Setup (Recommended)
```powershell
# Single command startup - installs deps, sets up DB, starts services
.\setup-and-run.ps1
```

### Method 2: Manual Orchestration
```bash
# Multiple terminals approach for better control
# Terminal 1
docker-compose up -d

# Terminal 2
cd services/api-gateway && npm run dev

# Terminal 3
cd apps/web && npm run dev
```

### Method 3: Individual Components
```bash
# Backend only
cd services/api-gateway
npm run build && node dist/index.js

# Frontend only
cd apps/web
npm run dev
```

---

## 📦 Workspace Configuration

### Package Dependencies

```yaml
apps:
  - web:                    # Next.js frontend
      dependencies:
        - @property-manager/core  # Shared types

packages:
  - core:                   # Database + shared utilities
      dependencies:
        - @prisma/client
        - zod
  - sync-engine:            # Calendar sync logic
      dependencies:
        - ical.js
        - ical
  - platform-integrations:  # External APIs
      dependencies:
        - axios

services:
  - api-gateway:            # Express backend
      dependencies:
        - @property-manager/core
        - express
        - cors
        - jsonwebtoken
  - sync-worker:            # Background jobs
      dependencies:
        - @property-manager/sync-engine
```

---

## 🗄️ Database Architecture

### Database: PostgreSQL 15

```sql
-- Core domain models
Core Entities:
  ├─ accounts           (Business entity)
  ├─ users              (Team members)
  ├─ properties         (Rental properties)
  ├─ owners             (Property owners)
  ├─ bookings           (Reservations)
  ├─ guests             (Booking guests)
  ├─ availability_blocks (Calendar blocks)
  ├─ maintenance_contacts (Service providers)
  ├─ platform_auths     (Integration credentials)
  └─ seasonal_rates     (Dynamic pricing)

-- Relationships
  properties -< bookings, guests, availability_blocks
  properties -> owners
  bookings -> guests, platform_auths
  accounts -> users, properties
```

### Migrations Strategy

```
Sequential versioning:
├─ 20260221165927_init
│  └─ Create core tables: accounts, users, properties, bookings, etc.
├─ 20260428155831_add_platform_fields_to_bookings
│  └─ Add Airbnb/Booking integration fields
├─ 20260502182835_add_owners_documents_and_links
│  └─ Add owner management
├─ 20260503124850_add_icalurl_to_properties
│  └─ Add calendar sync support
├─ 20260504101546_add_unique_constraint_on_availability
│  └─ Add data integrity constraints
└─ 20260504145730_add_maintenance_contacts
   └─ Add maintenance tracking
```

---

## 🔌 API Architecture

### REST Endpoints Structure

```
Authentication:
  POST /api/auth/login          → Get JWT token
  POST /api/auth/register       → Create account + user

Resources (All require JWT):
  GET    /api/properties        → List all properties
  POST   /api/properties        → Create property
  GET    /api/properties/:id    → Get property detail
  PUT    /api/properties/:id    → Update property
  DELETE /api/properties/:id    → Delete property

  GET    /api/owners            → List owners
  POST   /api/owners            → Create owner
  GET    /api/owners/:id        → Get owner detail
  PUT    /api/owners/:id        → Update owner
  DELETE /api/owners/:id        → Delete owner

  GET    /api/bookings          → List bookings
  POST   /api/bookings          → Create booking
  PUT    /api/bookings/:id      → Update booking status

  GET    /api/availability/:propertyId
  POST   /api/availability      → Block/unblock dates

  GET    /api/maintenance/:propertyId
  POST   /api/maintenance       → Add maintenance contact

Admin:
  POST /api/admin/import-booking-properties
```

### Response Format

```typescript
// Success Response (2xx)
{
  data: T,                    // or array [T...]
  status: 200,                // HTTP status code
  timestamp: "2026-06-11T..."
}

// List Response (with pagination)
{
  data: T[],
  page: 1,
  limit: 20,
  total: 150
}

// Error Response (4xx/5xx)
{
  error: "Descriptive error message",
  status: 400,
  details?: { field: "error message" }
}

// Authentication Error (401)
{
  error: "Non autorizzato",
  status: 401
}

// Not Found (404)
{
  error: "Resource not found",
  status: 404
}

// Conflict (409)
{
  error: "Email già registrata",
  status: 409
}

// Validation Error (400)
{
  error: "Validation failed",
  status: 400,
  details: {
    firstName: "Required field",
    email: "Invalid email format"
  }
}
```

---

## 🔐 Authentication & Authorization

### JWT Token Structure

```
Header:   { alg: "HS256", typ: "JWT" }
Payload:  {
  userId: string,
  accountId: string,
  role: "ADMIN" | "MANAGER" | "VIEWER",
  iat: number,
  exp: number  // 24 hours from issue
}
Signature: HMAC-SHA256(header.payload, ACCESS_TOKEN_SECRET)
```

### Authorization Levels

```
ADMIN:   Full access to all resources and settings
MANAGER: Can manage properties and bookings
VIEWER:  Read-only access to data
```

### Protected Endpoints

```typescript
// All endpoints under /api/... require JWT
// Exception: /api/auth/login, /api/auth/register (public)

// JWT passed in Authorization header:
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

// Token verification in middleware:
const token = req.headers.authorization?.replace('Bearer ', '');
if (!token) return res.status(401).json({ error: 'Missing token' });
const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
req.userId = decoded.userId;
```

---

## 📝 Code Standards

### Naming Conventions

```typescript
// Files
./components/PropertyCard.tsx         // PascalCase for components
./utils/formatPrice.ts                // camelCase for utilities
./types/property.ts                   // lowercase for types

// Variables & Constants
const MAX_GUESTS = 10;                // UPPER_SNAKE_CASE constants
let currentPage = 1;                  // camelCase variables
function fetchProperties() {}         // camelCase functions
class PropertyManager {}              // PascalCase classes

// Database
schema: camelCase fields             // firstName, lastName, ownerId
table names: snake_case plural       // properties, owners, bookings
```

### TypeScript Strictness

```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "noUnusedLocals": true,
    "noImplicitReturns": true
  }
}
```

### Import Organization

```typescript
// 1. Node.js/Third-party
import { Request, Response } from 'express';
import { z } from 'zod';

// 2. Project imports
import { prisma } from '@property-manager/core';
import { verifyJWT } from '../middleware/auth';

// 3. Local imports
import { validateEmail } from './utils';
```

---

## 🔄 Development Workflow

### Feature Branch Workflow

```bash
# 1. Create feature branch
git checkout -b feature/descriptive-name

# 2. Make changes
# 3. Commit with conventional message
git commit -m "feat(scope): description"

# 4. Push to remote
git push origin feature/descriptive-name

# 5. Create Pull Request
# 6. Code review (1+ approvals required)
# 7. Merge to main branch
# 8. Delete feature branch
```

### Commit Message Format

```
<type>(<scope>): <subject>

<body>

<footer>

Types:
  feat:     New feature
  fix:      Bug fix
  docs:     Documentation change
  style:    Code formatting (no logic change)
  refactor: Code restructuring (no feature change)
  perf:     Performance improvement
  test:     Test addition/modification
  chore:    Dependencies, configuration

Scopes:
  auth, properties, owners, bookings, bookings, availability,
  maintenance, frontend, backend, db, ci

Examples:
feat(auth): implement JWT token refresh mechanism
fix(properties): correct price calculation for discounts
docs(readme): update setup instructions
refactor(api): extract validation middleware
```

---

## ✅ Quality Checklist

### Before Committing

```
□ Code compiles without errors (npm run build)
□ TypeScript has no errors (npx tsc --noEmit)
□ All tests pass (npm run test)
□ ESLint passes (npm run lint)
□ No console.log statements left
□ Error messages are user-friendly
□ API responses follow standard format
□ Database queries are optimized
□ Security review (no hardcoded secrets)
```

### Before Merging

```
□ All PR comments resolved
□ Tests have good coverage
□ Performance impact analyzed
□ Documentation updated
□ Backwards compatibility checked
□ Deployment plan documented
```

---

## 🚨 Environment & Security

### Required Environment Variables

```env
# Database
DATABASE_URL="postgresql://..."
REDIS_URL="redis://localhost:6379"

# Authentication
ACCESS_TOKEN_SECRET="<random-base64-string>"
JWT_EXPIRY="24h"

# Server
PORT=4000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000

# Logging
LOG_LEVEL=info
```

### Secrets Management

```
✓ Never commit .env files
✓ Use .env.example for template
✓ Rotate secrets regularly
✓ Use strong random values
✓ Store in secure vault (production)
✓ Never log sensitive data
```

---

## 📊 Performance Targets

### Backend
```
API Response Time:  < 200ms (95th percentile)
Database Query:     < 100ms
Cache Hit Rate:     > 80%
Error Rate:         < 0.1%
Uptime:             > 99.5%
```

### Frontend
```
Page Load:          < 2s (first contentful paint)
Time to Interactive: < 3s
Lighthouse Score:   > 90
Core Web Vitals:    All green
Bundle Size:        < 500KB
```

---

## 🔗 Key Resources

| Resource | Link |
|----------|------|
| Prisma Docs | https://www.prisma.io/docs/ |
| Next.js Docs | https://nextjs.org/docs |
| Express Guide | https://expressjs.com/ |
| TypeScript | https://www.typescriptlang.org/ |
| Zod Validation | https://zod.dev/ |
| TailwindCSS | https://tailwindcss.com/ |

---

## 📞 Contact & Support

- **Issues**: Report in GitHub Issues
- **Discussions**: Use GitHub Discussions
- **Documentation**: See README.md and DEVELOPMENT.md
- **Questions**: Reach out to development team

---

**Last Updated**: 2026-06-11  
**Maintained By**: Development Team  
**Status**: Active Development
