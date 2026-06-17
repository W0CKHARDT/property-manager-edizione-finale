# 🏠 Property Manager - Complete Developer Guide

**Property Manager** è una piattaforma completa di gestione immobiliare con integrazione di calendario iCal, sincronizzazione booking da Airbnb/Booking.com, e gestione dei proprietari.

## 📋 Indice

1. [Quick Start](#quick-start)
2. [Architettura](#architettura)
3. [Stack Tecnologico](#stack-tecnologico)
4. [Setup Sviluppo](#setup-sviluppo)
5. [Standard di Codice](#standard-di-codice)
6. [API Endpoints](#api-endpoints)
7. [Database Schema](#database-schema)
8. [Workflow Tipico](#workflow-tipico)
9. [Testing](#testing)
10. [Troubleshooting](#troubleshooting)

---

## ⚡ Quick Start

### Opzione 1: Script Automatico (Consigliato)

```powershell
# Da PowerShell, nella root del progetto
.\setup-and-run.ps1

# Opzioni disponibili:
# .\setup-and-run.ps1 -NoDocker         # Salta Docker setup
# .\setup-and-run.ps1 -NoFrontend       # Solo backend
# .\setup-and-run.ps1 -NoBackend        # Solo frontend
```

### Opzione 2: Setup Manuale

```bash
# 1. Installa dipendenze
pnpm install

# 2. Setup database
pnpm db:setup

# 3. In una finestra terminal: avvia backend
cd services/api-gateway
npm run build
node dist/index.js

# 4. In un'altra finestra: avvia frontend
cd apps/web
npm run dev
```

**Accedi con:**
- Email: `admin@example.com`
- Password: `Admin123!`

---

## 🏗️ Architettura

```
property-manager/
├── apps/
│   └── web/                          # Frontend Next.js 16
│       ├── src/
│       │   ├── app/                  # Route pages (App Router)
│       │   │   ├── page.tsx          # Home
│       │   │   ├── login/
│       │   │   ├── register/         # NEW - Registrazione utenti
│       │   │   └── dashboard/        # Layout dashboard
│       │   └── lib/
│       │       └── api.ts            # Client HTTP con JWT
│       ├── public/                   # Static assets + PWA manifest
│       └── package.json
│
├── packages/
│   ├── core/                         # Prisma + tipos + utils
│   │   ├── prisma/
│   │   │   ├── schema.prisma         # Database schema
│   │   │   └── migrations/           # SQL migrations
│   │   └── src/
│   │       ├── types/                # Shared TypeScript types
│   │       ├── utils/                # Helper functions
│   │       └── validators/           # Zod schemas for validation
│   ├── sync-engine/                  # iCal sync logic
│   │   └── src/
│   │       ├── syncService.ts        # Main sync orchestrator
│   │       └── providers/            # iCal/Booking providers
│   └── platform-integrations/        # External platform adapters
│
├── services/
│   ├── api-gateway/                  # Express backend
│   │   ├── src/
│   │   │   ├── index.ts              # Server entry + routes
│   │   │   ├── routes/               # API endpoints
│   │   │   │   ├── auth.ts           # Login/Register
│   │   │   │   ├── properties.ts     # Property CRUD
│   │   │   │   ├── owners.ts         # Owner CRUD (NEW)
│   │   │   │   ├── bookings.ts
│   │   │   │   ├── availability.ts
│   │   │   │   ├── maintenance.ts    # Maintenance contacts
│   │   │   │   ├── guests.ts
│   │   │   │   ├── platformauth.ts   # Platform integration
│   │   │   │   └── exportCalendar.ts
│   │   │   └── services/
│   │   │       ├── syncWrapper.ts    # Dynamic sync-engine loading
│   │   │       └── bookingImportService.ts
│   │   └── tsconfig.json             # Backend TypeScript config
│   └── sync-worker/                  # Background job processor
│
├── docker-compose.yml                # PostgreSQL + Redis
├── pnpm-workspace.yaml               # Monorepo config
├── turbo.json                        # Build orchestration
└── README.md                         # This file
```

---

## 🛠️ Stack Tecnologico

### Frontend
- **Framework**: Next.js 16.2.3 (React 19.2.4)
- **Styling**: TailwindCSS 4
- **State**: React Query v3, React Hook Form
- **Runtime**: TypeScript 5
- **PWA**: next-pwa

### Backend
- **Runtime**: Node.js 22 (Express 4.22)
- **Database**: PostgreSQL 15 (Prisma ORM v5.22)
- **Cache**: Redis 7
- **Auth**: JWT (jsonwebtoken 9.0.0)
- **Validation**: Zod (type-safe schema validation)

### Infrastructure
- **Containerization**: Docker + Docker Compose
- **Task Automation**: Turbo (monorepo build)
- **Package Manager**: pnpm (workspaces)

---

## 🔧 Setup Sviluppo

### Prerequisiti

```
✓ Node.js >= 18.0.0
✓ pnpm >= 8.0.0
✓ Docker Desktop (optional, for local PostgreSQL)
✓ Git
```

### Variabili d'Ambiente

Crea `.env` nella root del progetto:

```env
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/property_manager?schema=public"

# JWT Secret (genera con: openssl rand -base64 32)
ACCESS_TOKEN_SECRET="your-secret-key-here"

# CORS
CORS_ORIGIN="http://localhost:3000"

# Redis (optional)
REDIS_URL="redis://localhost:6379"

# Node environment
NODE_ENV="development"
```

### Database Setup

```bash
# Generate Prisma Client
pnpm db:generate

# Create/update database schema
pnpm db:migrate

# Seed initial data (admin account)
pnpm db:seed

# Launch Prisma Studio (visual DB browser)
pnpm --filter @property-manager/core exec prisma studio
```

### Development Mode

```bash
# Terminal 1: Backend (auto-recompile on changes)
cd services/api-gateway
npm run dev

# Terminal 2: Frontend (auto-reload)
cd apps/web
npm run dev

# Open browser
http://localhost:3000
```

---

## 📝 Standard di Codice

### Naming Conventions

```typescript
// Files
- components/PropertyCard.tsx           // PascalCase per component
- utils/formatPrice.ts                  // camelCase per utility
- types/property.ts                     // camelCase per types
- routes/properties.ts                  // camelCase per routes

// Variables & Functions
const maxGuests = 5;                    // const preferito
let count = 0;                          // let per mutabili
function fetchProperties() {}           // camelCase
class PropertyManager {}                // PascalCase per classi

// Constants
const DEFAULT_TIMEOUT = 5000;           // UPPER_SNAKE_CASE
const MAX_GUESTS = 10;
```

### TypeScript

```typescript
// ✓ Sempre esplicito
interface Property {
  id: string;
  name: string;
  price: number;
  created_at: Date;
}

// ✓ Evita 'any'
function processData(data: unknown): Property {
  if (isValidProperty(data)) {
    return data as Property;
  }
  throw new Error("Invalid data");
}

// ✓ Generics per riusabilità
function paginate<T>(items: T[], page: number, size: number): T[] {
  return items.slice((page - 1) * size, page * size);
}

// ✗ Evita
let result: any = fetchData();  // No!
```

### React Components

```typescript
// ✓ Functional components con TypeScript
interface PropertyCardProps {
  propertyId: string;
  onEdit?: (id: string) => void;
}

export function PropertyCard({ propertyId, onEdit }: PropertyCardProps) {
  const [property, setProperty] = useState<Property | null>(null);

  useEffect(() => {
    fetchProperty(propertyId).then(setProperty);
  }, [propertyId]);

  return <div className="p-4">...</div>;
}

// ✓ Custom hooks per logica
export function useProperty(propertyId: string) {
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetchProperty(propertyId)
      .then(setProperty)
      .finally(() => setLoading(false));
  }, [propertyId]);

  return { property, loading };
}
```

### Express Endpoints

```typescript
// ✓ Consistent structure
router.get('/api/properties/:id', verifyJWT, async (req, res, next) => {
  try {
    const property = await prisma.properties.findUniqueOrThrow({
      where: { id: req.params.id }
    });
    res.json(property);
  } catch (error) {
    next(error);  // Pass to global error handler
  }
});

// ✓ Error handling
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('❌ Error:', err);
  const status = err instanceof PrismaClientKnownRequestError ? 400 : 500;
  res.status(status).json({ error: err.message });
});

// ✓ Validation with Zod
const createPropertySchema = z.object({
  internalName: z.string().min(1),
  city: z.string().min(1),
  basePrice: z.number().min(0)
});

router.post('/properties', async (req, res) => {
  const parsed = createPropertySchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ errors: parsed.error });
  // ... rest of logic
});
```

### Error Handling

```typescript
// ✓ Consistent error responses
interface ApiError {
  error: string;
  status: number;
  timestamp: string;
}

// ✓ Meaningful messages
res.status(409).json({ 
  error: "Email già registrata",
  status: 409 
});

// ✓ Logging
console.error('❌ Database error:', err);
console.warn('⚠ Deprecation warning:', msg);
console.info('ℹ Info message:', msg);
```

### Git Commit Messages

```
Format: <type>(<scope>): <subject>

Types:
  feat:     New feature
  fix:      Bug fix
  docs:     Documentation
  style:    Code style (formatting)
  refactor: Code restructuring
  perf:     Performance improvement
  test:     Tests
  chore:    Dependencies, config

Examples:
  feat(auth): add email verification
  fix(owners): validate phone format
  docs: update API endpoints in README
  refactor(frontend): extract PropertyCard component
```

---

## 🔌 API Endpoints

### Authentication

```typescript
POST   /api/auth/login
       Body: { email, password }
       Response: { accessToken }

POST   /api/auth/register
       Body: { email, password, firstName, lastName, companyName? }
       Response: { accessToken }
```

### Properties

```typescript
GET    /api/properties
       Headers: { Authorization: Bearer <token> }
       Response: Property[]

POST   /api/properties
       Headers: { Authorization: Bearer <token> }
       Body: { internalName, city, basePrice, ... }
       Response: Property

GET    /api/properties/:id
       Headers: { Authorization: Bearer <token> }
       Response: Property

PUT    /api/properties/:id
       Headers: { Authorization: Bearer <token> }
       Body: { internalName?, basePrice?, maxGuests?, ... } (partial update)
       Response: Property

DELETE /api/properties/:id
       Headers: { Authorization: Bearer <token> }
       Response: 204 No Content

POST   /api/properties/:id/sync-ical
       Headers: { Authorization: Bearer <token> }
       Body: { icalUrl }
       Response: { synced: number }
```

### Owners (NEW)

```typescript
GET    /api/owners
       Headers: { Authorization: Bearer <token> }
       Response: Owner[] (with related properties)

POST   /api/owners
       Headers: { Authorization: Bearer <token> }
       Body: { firstName, lastName, email?, phone?, mobile?, notes? }
       Response: Owner

GET    /api/owners/:id
       Headers: { Authorization: Bearer <token> }
       Response: Owner (with properties array)

PUT    /api/owners/:id
       Headers: { Authorization: Bearer <token> }
       Body: { firstName?, lastName?, email?, phone?, mobile?, notes? }
       Response: Owner

DELETE /api/owners/:id
       Headers: { Authorization: Bearer <token> }
       Response: 204 No Content
```

### Maintenance Contacts

```typescript
GET    /api/maintenance/:propertyId
       Headers: { Authorization: Bearer <token> }
       Response: MaintenanceContact[]

POST   /api/maintenance
       Headers: { Authorization: Bearer <token> }
       Body: { propertyId, name, category, phone }
       Response: MaintenanceContact

PUT    /api/maintenance/:id
       Headers: { Authorization: Bearer <token> }
       Body: { name?, phone?, category? }
       Response: MaintenanceContact

DELETE /api/maintenance/:id
       Headers: { Authorization: Bearer <token> }
       Response: 204 No Content
```

### Availability

```typescript
GET    /api/availability/:propertyId
       Headers: { Authorization: Bearer <token> }
       Response: AvailabilityBlock[]

POST   /api/availability
       Headers: { Authorization: Bearer <token> }
       Body: { propertyId, startDate, endDate, isAvailable }
       Response: AvailabilityBlock

DELETE /api/availability/:id
       Headers: { Authorization: Bearer <token> }
       Response: 204 No Content
```

### Bookings

```typescript
GET    /api/bookings
       Headers: { Authorization: Bearer <token> }
       Response: Booking[]

GET    /api/bookings/:id
       Headers: { Authorization: Bearer <token> }
       Response: Booking

POST   /api/bookings
       Headers: { Authorization: Bearer <token> }
       Body: { propertyId, guestId, startDate, endDate, status }
       Response: Booking
```

---

## 📊 Database Schema

### Core Tables

```sql
-- Accounts (Business Entity)
accounts {
  id: String (PK)
  name: String
  email: String (Unique)
  subscription: String (BASIC|PRO|ENTERPRISE)
  created_at: DateTime
}

-- Users (Team Members)
users {
  id: String (PK)
  accountId: String (FK)
  email: String (Unique)
  password: String (hashed)
  firstName: String
  lastName: String
  role: Enum (ADMIN|MANAGER|VIEWER)
  created_at: DateTime
}

-- Properties
properties {
  id: String (PK)
  accountId: String (FK)
  internalName: String
  city: String
  basePrice: Int
  maxGuests: Int
  bedrooms: Int
  bathrooms: Int
  ownerId: String (FK, nullable)
  isActive: Boolean
  icalUrl: String (nullable)
  created_at: DateTime
  updated_at: DateTime
}

-- Owners (Proprietari)
owners {
  id: String (PK)
  accountId: String (FK)
  firstName: String
  lastName: String
  email: String (nullable)
  phone: String (nullable)
  mobile: String (nullable)
  notes: String (nullable)
  created_at: DateTime
  updated_at: DateTime
}

-- Availability Blocks
availability_blocks {
  id: String (PK)
  propertyId: String (FK)
  startDate: DateTime
  endDate: DateTime
  isAvailable: Boolean
  created_at: DateTime
}

-- Bookings
bookings {
  id: String (PK)
  propertyId: String (FK)
  guestId: String (FK)
  startDate: DateTime
  endDate: DateTime
  status: Enum (PENDING|CONFIRMED|CANCELLED)
  totalPrice: Int
  source: String (AIRBNB|BOOKING|VRBO|DIRECT)
  platformBookingId: String (nullable)
  created_at: DateTime
}

-- Maintenance Contacts
maintenance_contacts {
  id: String (PK)
  propertyId: String (FK)
  name: String
  category: Enum (PLUMBING|ELECTRICAL|CARPENTRY|CLEANING)
  phone: String
  created_at: DateTime
}

-- Platform Auth (per integrazioni esterne)
platform_auths {
  id: String (PK)
  accountId: String (FK)
  platform: String (AIRBNB|BOOKING|VRBO)
  accessToken: String (encrypted)
  refreshToken: String (nullable, encrypted)
  expiresAt: DateTime (nullable)
}
```

---

## 🔄 Workflow Tipico

### 1. Feature Development

```bash
# 1. Crea branch feature
git checkout -b feat/add-owner-notes

# 2. Implementa backend endpoint
# Edit: services/api-gateway/src/routes/owners.ts

# 3. Implementa frontend
# Edit: apps/web/src/app/dashboard/owners/...

# 4. Test
npm run test

# 5. Commit
git add .
git commit -m "feat(owners): add notes field to owner profile"
git push origin feat/add-owner-notes
```

### 2. Bug Fix

```bash
git checkout -b fix/property-price-validation

# 1. Fix nel backend
# 2. Aggiungi test
# 3. Test in browser
# 4. Commit e push
```

### 3. Database Migration

```bash
# 1. Edit: packages/core/prisma/schema.prisma
# 2. Create migration
pnpm db:migrate

# 3. Run migration on dev database
pnpm --filter @property-manager/core exec prisma migrate deploy

# 4. Update TypeScript types (auto-generated)
pnpm db:generate
```

---

## ✅ Testing

### Backend API Testing

```bash
# Con curl (Windows PowerShell)
$token = "eyJ..."; 
$headers = @{"Authorization" = "Bearer $token"};
Invoke-WebRequest -Uri "http://localhost:4000/api/owners" `
  -Method Get -Headers $headers
```

### Frontend Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Coverage report
npm run test:coverage
```

### Manual Testing Checklist

```
□ Authentication
  □ Login con credenziali valide
  □ Login con password errata
  □ Register nuovo utente
  □ Register con email duplicata

□ Properties
  □ Creare proprietà
  □ Aggiornare proprietà
  □ Elimina proprietà
  □ Sync iCal URL

□ Owners
  □ Creare proprietario
  □ Aggiornare proprietario
  □ Elimina proprietario
  □ Validazione email/phone

□ Performance
  □ Caricare lista di 100+ proprietà
  □ Aggiornare batch proprietà
  □ Verificare memory usage
```

---

## 🚨 Troubleshooting

### Port già in uso

```powershell
# Trova PID sulla porta
netstat -ano | findstr :4000

# Termina processo
taskkill /PID <PID> /F
```

### Database connection error

```bash
# Verifica connection string
echo $env:DATABASE_URL

# Reset database
pnpm --filter @property-manager/core exec prisma migrate reset
```

### Frontend non vede backend

```bash
# Verifica CORS in services/api-gateway/src/index.ts
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:3000';

# Verifica authorization header
# apps/web/lib/api.ts include Authorization: Bearer
```

### TypeScript errors

```bash
# Rigenera Prisma Client
pnpm db:generate

# Resetta build cache
rm -r services/api-gateway/dist
rm -r apps/web/.next

# Ricompila
npm run build
```

### JWT token scaduto

```typescript
// Token scade dopo 1 giorno
// Effettuare nuovo login per ottenerne uno nuovo
// POST /api/auth/login
```

---

## 📦 Deploy

### Docker Image (Backend)

```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY . .
RUN pnpm install --frozen-lockfile
WORKDIR /app/services/api-gateway
RUN npm run build
EXPOSE 4000
CMD ["node", "dist/index.js"]
```

### Environment Variables (Production)

```env
DATABASE_URL="postgresql://user:pass@host:5432/db"
ACCESS_TOKEN_SECRET="<strong-random-secret>"
CORS_ORIGIN="https://yourdomain.com"
NODE_ENV="production"
```

### Database Backup

```bash
# Backup PostgreSQL
pg_dump property_manager > backup.sql

# Restore
psql property_manager < backup.sql
```

---

## 📞 Support & Resources

- **Prisma Documentation**: https://www.prisma.io/docs/
- **Next.js Documentation**: https://nextjs.org/docs
- **Express Documentation**: https://expressjs.com/
- **PostgreSQL Documentation**: https://www.postgresql.org/docs/

---

## 📄 License

Property Manager © 2026 - All rights reserved
