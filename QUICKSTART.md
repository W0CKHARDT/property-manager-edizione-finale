# 🚀 Quick Reference - Property Manager Commands

## Project Startup

### All-in-One Setup & Run
```powershell
# Windows PowerShell (Recommended)
.\setup-and-run.ps1

# With options
.\setup-and-run.ps1 -NoDocker         # Skip Docker database
.\setup-and-run.ps1 -NoFrontend       # Only backend
.\setup-and-run.ps1 -NoBackend        # Only frontend
```

### Manual Startup (Multiple Terminals)
```bash
# Terminal 1: Database
docker-compose up -d

# Terminal 2: Backend
cd services/api-gateway
npm run build
npm run dev

# Terminal 3: Frontend
cd apps/web
npm run dev

# Terminal 4: View logs
pnpm --filter @property-manager/core exec prisma studio
```

---

## 📦 Dependency Management

```bash
# Install all dependencies
pnpm install

# Install specific workspace
pnpm --filter @property-manager/api-gateway add express

# Update dependencies
pnpm update

# Clean install (removes lock file)
pnpm install --force

# Remove node_modules
pnpm recursive exec rm -rf node_modules
pnpm install
```

---

## 🗄️ Database Commands

```bash
# Generate Prisma Client
pnpm db:generate

# Create/update schema
pnpm db:migrate

# Apply migrations
pnpm db:migrate

# Seed initial data (admin account)
pnpm db:seed

# Combined setup
pnpm db:setup

# View database (Prisma Studio)
pnpm --filter @property-manager/core exec prisma studio

# Reset database (DROP + RECREATE + SEED)
pnpm --filter @property-manager/core exec prisma migrate reset

# Check migration status
pnpm --filter @property-manager/core exec prisma migrate status

# Create new migration
pnpm --filter @property-manager/core exec prisma migrate dev --name "your_migration_name"
```

---

## 🔨 Build & Compilation

```bash
# Build all packages
npm run build

# Build specific service
cd services/api-gateway
npm run build

# Watch mode (auto-rebuild)
npm run dev

# Clean build
rm -rf dist
npm run build

# Check for TypeScript errors
npx tsc --noEmit
```

---

## 🧪 Testing

```bash
# Run all tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm run test -- owners.test.ts

# Run E2E tests
npm run test:e2e
```

---

## 📝 Linting & Formatting

```bash
# Check ESLint
npm run lint

# Fix ESLint issues
npm run lint:fix

# Format with Prettier
npm run format

# Check format
npm run format:check

# TypeScript check
npx tsc --noEmit
```

---

## 🔌 API Testing

### Using PowerShell (Windows)

```powershell
# Login and get token
$response = Invoke-WebRequest -Uri "http://localhost:4000/api/auth/login" `
  -Method Post `
  -ContentType "application/json" `
  -Body (@{email="admin@example.com";password="Admin123!"} | ConvertTo-Json)

$token = ($response.Content | ConvertFrom-Json).accessToken

# Save token for reuse
$headers = @{"Authorization" = "Bearer $token"}

# Test endpoints
Invoke-WebRequest -Uri "http://localhost:4000/api/owners" `
  -Method Get `
  -Headers $headers | Select-Object -ExpandProperty Content | ConvertFrom-Json

Invoke-WebRequest -Uri "http://localhost:4000/api/properties" `
  -Method Get `
  -Headers $headers
```

### Using curl (if available)
```bash
# Login
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"Admin123!"}'

# Save token
export TOKEN="eyJhbG..."

# Test endpoint
curl -X GET http://localhost:4000/api/owners \
  -H "Authorization: Bearer $TOKEN"
```

---

## 🐛 Debugging

### Backend Debugging

```bash
# Run with debugging
node --inspect services/api-gateway/dist/index.js

# Or with ts-node
npx ts-node --inspect services/api-gateway/src/index.ts

# Then open: chrome://inspect in Chrome
```

### Frontend Debugging

```bash
# React DevTools browser extension
# Redux DevTools browser extension

# Console logging with types
console.log('👉 Value:', value, typeof value);
console.error('❌ Error:', error);
console.warn('⚠️  Warning:', message);
console.info('ℹ️  Info:', message);
```

### Database Debugging

```bash
# Open Prisma Studio
pnpm --filter @property-manager/core exec prisma studio

# Connect to PostgreSQL directly
psql postgresql://postgres:postgres@localhost:5432/property_manager

# View logs
docker-compose logs postgres
```

---

## 🔄 Git Operations

```bash
# Status
git status

# Create branch
git checkout -b feature/my-feature

# Stage changes
git add .
git add src/file.ts

# Commit
git commit -m "feat(scope): description"

# Push
git push origin feature/my-feature

# Pull latest
git pull origin main

# Merge branch
git merge feature/my-feature

# Delete branch
git branch -d feature/my-feature
git push origin --delete feature/my-feature

# Stash changes
git stash
git stash pop

# Rebase
git rebase main
git rebase --continue
```

---

## 🔓 Authentication Testing

```powershell
# Account credentials (pre-seeded)
Email:    admin@example.com
Password: Admin123!
```

---

## 🌐 Useful URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend Health | http://localhost:4000/health |
| Prisma Studio | http://localhost:5555 |
| Docker Redis | localhost:6379 |
| PostgreSQL | localhost:5432 |
| Dashboard | http://localhost:3000/dashboard |

---

## 🔑 Environment Variables

Create `.env` in project root:

```env
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/property_manager?schema=public"

# JWT
ACCESS_TOKEN_SECRET="your-secret-key-here"
JWT_EXPIRY="24h"

# Server
PORT=4000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000

# Redis (optional)
REDIS_URL=redis://localhost:6379

# Logging
LOG_LEVEL=debug
```

---

## 📊 Port Reference

| Port | Service | URL |
|------|---------|-----|
| 3000 | Frontend (Next.js) | http://localhost:3000 |
| 4000 | Backend (Express) | http://localhost:4000 |
| 5432 | Database (PostgreSQL) | postgres://localhost:5432 |
| 5555 | Prisma Studio | http://localhost:5555 |
| 6379 | Redis Cache | redis://localhost:6379 |

---

## ⚠️ Troubleshooting Commands

```bash
# Kill process on port
# Windows PowerShell
netstat -ano | findstr :4000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:4000 | xargs kill -9

# Clear npm cache
npm cache clean --force
pnpm store prune

# Reinstall from scratch
rm -rf node_modules pnpm-lock.yaml
pnpm install

# Reset database
pnpm --filter @property-manager/core exec prisma migrate reset --force

# Check disk space
df -h

# Check memory
free -m
```

---

## 📚 Useful npm Scripts

```json
{
  "scripts": {
    "dev": "turbo run dev --no-daemon",
    "build": "turbo run build --no-daemon",
    "test": "turbo run test --no-daemon",
    "lint": "turbo run lint --no-daemon",
    "db:generate": "pnpm --filter @property-manager/core exec prisma generate",
    "db:migrate": "pnpm --filter @property-manager/core exec prisma migrate deploy",
    "db:seed": "pnpm --filter @property-manager/core exec prisma db seed",
    "db:setup": "pnpm db:generate && pnpm db:migrate && pnpm db:seed"
  }
}
```

---

## 🎯 Common Tasks

### Add New Endpoint

1. Create route file: `services/api-gateway/src/routes/myendpoint.ts`
2. Add validation schema: `packages/core/src/validators/schemas.ts`
3. Register in index.ts: `app.use('/api/myendpoint', myRouter);`
4. Test with PowerShell curl
5. Add tests in `__tests__/routes/myendpoint.test.ts`
6. Commit: `feat(myendpoint): add new endpoints`

### Modify Database Schema

1. Edit: `packages/core/prisma/schema.prisma`
2. Run: `pnpm db:migrate`
3. Name migration: e.g., "add_field_to_table"
4. Check generated SQL
5. Run: `pnpm db:generate`
6. Update TypeScript types if needed
7. Test changes

### Create New Component

1. Create file: `apps/web/src/components/MyComponent.tsx`
2. Export component with proper types
3. Use in page: `import { MyComponent } from '@/components/MyComponent'`
4. Add tests: `__tests__/components/MyComponent.test.tsx`
5. Document props in JSDoc comment

---

## 📖 Useful Links

- **Prisma Docs**: https://www.prisma.io/docs/
- **Next.js Docs**: https://nextjs.org/docs
- **Express Docs**: https://expressjs.com/
- **TypeScript Docs**: https://www.typescriptlang.org/docs/
- **Zod Docs**: https://zod.dev/
- **TailwindCSS Docs**: https://tailwindcss.com/docs
- **React Query Docs**: https://tanstack.com/query/latest

---

**Last Updated**: 2026-06-11  
**Quick Reference for Property Manager Development**
