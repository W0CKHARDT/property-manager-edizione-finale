# 🛠️ Development Guidelines - Property Manager

Questo documento fornisce linee guida dettagliate per lo sviluppo nel progetto Property Manager.

## 📋 Sommario

1. [Project Structure](#project-structure)
2. [Git Workflow](#git-workflow)
3. [Code Quality](#code-quality)
4. [Frontend Development](#frontend-development)
5. [Backend Development](#backend-development)
6. [Database Development](#database-development)
7. [Testing Strategy](#testing-strategy)
8. [Performance Guidelines](#performance-guidelines)
9. [Security Practices](#security-practices)

---

## 📁 Project Structure

### App Web (Frontend)

```
apps/web/src/
├── app/
│   ├── layout.tsx              # Root layout con navbar
│   ├── page.tsx                # Landing page
│   ├── login/
│   │   └── page.tsx            # Login form
│   ├── register/
│   │   └── page.tsx            # Registration form (NEW)
│   └── dashboard/
│       ├── layout.tsx          # Dashboard wrapper
│       ├── page.tsx            # Dashboard overview
│       ├── properties/
│       │   ├── page.tsx        # Properties list
│       │   ├── [id]/
│       │   │   └── page.tsx    # Property detail
│       │   └── new/
│       │       └── page.tsx    # Create property
│       ├── owners/             # NEW
│       │   ├── page.tsx        # Owners list
│       │   └── [id]/
│       │       └── page.tsx    # Owner detail
│       ├── bookings/
│       ├── calendar/
│       └── integrations/
│
└── lib/
    ├── api.ts                  # HTTP client con JWT
    ├── hooks/
    │   └── useAuth.ts          # Auth context hook
    └── utils/
        ├── formatting.ts       # formatPrice, formatDate
        └── validation.ts       # Email, phone validation
```

### Services API Gateway (Backend)

```
services/api-gateway/src/
├── index.ts                    # Server setup, route registration
├── routes/
│   ├── auth.ts                 # POST login, POST register
│   ├── properties.ts           # CRUD properties
│   ├── owners.ts               # CRUD owners (NEW)
│   ├── bookings.ts
│   ├── availability.ts
│   ├── maintenance.ts
│   ├── guests.ts
│   ├── platformauth.ts
│   └── exportCalendar.ts
├── services/
│   ├── syncWrapper.ts          # Dynamic sync-engine loader
│   └── bookingImportService.ts
├── middleware/                 # OPTIONAL - Extract if grows
│   └── auth.ts                 # JWT verification
└── utils/                      # OPTIONAL
    └── errors.ts               # Error handling utilities
```

### Core Package (Shared Types/Utils)

```
packages/core/src/
├── types/
│   ├── models.ts               # TypeScript interfaces (from Prisma)
│   ├── api.ts                  # API request/response types
│   └── index.ts
├── utils/
│   ├── validation.ts           # Common validation functions
│   ├── formatting.ts
│   └── index.ts
├── validators/
│   └── schemas.ts              # Zod validation schemas
└── index.ts
```

---

## 🔄 Git Workflow

### Branch Naming

```
feature/description                    # New feature
fix/description                        # Bug fix
refactor/description                   # Code improvement
docs/description                       # Documentation
perf/description                       # Performance improvement

Examples:
feature/add-owner-management
fix/email-validation-bug
refactor/extract-api-utils
docs/update-setup-guide
```

### Commit Messages (Conventional Commits)

```
<type>(<scope>): <subject>

<body>

<footer>

Types: feat, fix, docs, style, refactor, perf, test, chore
Scopes: auth, properties, owners, bookings, frontend, backend, db

Examples:
feat(owners): add phone and mobile fields
  - Added phone and mobile columns to owners table
  - Updated API validation schemas
  - Added UI form fields for contact info
  
  Closes #42

fix(auth): prevent session after logout
  - Clear JWT from localStorage on logout
  - Reset auth state in Context
  - Redirect to login immediately

refactor(frontend): extract PropertyCard to component
  - Reduce Dashboard page complexity
  - Make PropertyCard reusable
  - Update types and props interface
```

### Pull Request Guidelines

1. **Title**: Concise summary matching commit message
2. **Description**: 
   ```markdown
   ## Changes
   - List of changes
   - What was added/fixed
   
   ## Testing
   - How to test the changes
   - Test cases covered
   
   ## Checklist
   - [ ] Code follows guidelines
   - [ ] Tests pass
   - [ ] No console errors
   - [ ] Documentation updated
   ```

3. **Review**:
   - At least 1 approval required
   - All tests must pass
   - No merge conflicts

---

## ✨ Code Quality

### Linting & Formatting

```bash
# ESLint
npm run lint

# Fix issues
npm run lint:fix

# Prettier (if configured)
npm run format
npm run format:check
```

### TypeScript Strictness

```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true
  }
}
```

### Code Review Checklist

- [ ] No `any` types (use `unknown` instead)
- [ ] All functions have return types
- [ ] Error handling present
- [ ] No console.log left in code
- [ ] Variables named descriptively
- [ ] Functions do one thing
- [ ] Comments explain "why", not "what"
- [ ] No code duplication
- [ ] Tests included/updated

---

## 🎨 Frontend Development

### Component Structure

```typescript
// MyComponent.tsx
import { ReactNode, useState } from 'react';
import { api } from '@/lib/api';

interface MyComponentProps {
  title: string;
  onClose?: () => void;
  children?: ReactNode;
}

export function MyComponent({ title, onClose, children }: MyComponentProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    try {
      setIsLoading(true);
      const result = await api.post('/endpoint', { data });
      // Handle success
    } catch (error) {
      console.error('Error:', error);
      // Handle error - show toast/modal
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <h2>{title}</h2>
      {children}
      <button onClick={handleSubmit} disabled={isLoading}>
        {isLoading ? 'Loading...' : 'Submit'}
      </button>
    </div>
  );
}
```

### Using React Query

```typescript
import { useQuery, useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';

interface Property {
  id: string;
  name: string;
}

// Fetch data
function PropertyList() {
  const { data: properties, isLoading } = useQuery({
    queryKey: ['properties'],
    queryFn: () => api.get('/properties')
  });

  if (isLoading) return <div>Loading...</div>;
  return <div>{properties?.map(p => <div key={p.id}>{p.name}</div>)}</div>;
}

// Mutations (create/update/delete)
function PropertyForm() {
  const queryClient = useQueryClient();
  
  const createProperty = useMutation({
    mutationFn: (data) => api.post('/properties', data),
    onSuccess: () => {
      // Invalidate cache to refetch
      queryClient.invalidateQueries({ queryKey: ['properties'] });
    }
  });

  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      createProperty.mutate(formData);
    }}>
      {/* form fields */}
    </form>
  );
}
```

### Styling with Tailwind

```typescript
export function PropertyCard() {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
      <h3 className="text-lg font-semibold text-gray-900">Property Name</h3>
      <p className="mt-2 text-gray-600">Description</p>
      <div className="mt-4 flex gap-2">
        <button className="rounded bg-blue-600 px-3 py-2 text-white hover:bg-blue-700">
          Edit
        </button>
        <button className="rounded border border-gray-300 px-3 py-2 text-gray-700 hover:bg-gray-50">
          Delete
        </button>
      </div>
    </div>
  );
}
```

### Form Handling with React Hook Form

```typescript
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createOwnerSchema } from '@property-manager/core';

export function OwnerForm() {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(createOwnerSchema)
  });

  return (
    <form onSubmit={handleSubmit(async (data) => {
      await api.post('/owners', data);
    })}>
      <div>
        <label>First Name</label>
        <input {...register('firstName')} />
        {errors.firstName && <span>{errors.firstName.message}</span>}
      </div>

      <div>
        <label>Email</label>
        <input type="email" {...register('email')} />
        {errors.email && <span>{errors.email.message}</span>}
      </div>

      <button type="submit">Create Owner</button>
    </form>
  );
}
```

---

## 🔧 Backend Development

### Route Handler Pattern

```typescript
import { Router, Request, Response, NextFunction } from 'express';
import { verifyJWT } from '../middleware/auth';

const router = Router();

interface AuthRequest extends Request {
  userId?: string;
  accountId?: string;
}

// GET - List
router.get('/', verifyJWT, async (req: AuthRequest, res, next) => {
  try {
    const items = await prisma.model.findMany({
      where: { accountId: req.accountId }
    });
    res.json(items);
  } catch (error) {
    next(error);
  }
});

// POST - Create
router.post('/', verifyJWT, async (req: AuthRequest, res, next) => {
  try {
    const validated = createSchema.parse(req.body);
    const item = await prisma.model.create({
      data: {
        ...validated,
        accountId: req.accountId,
        id: randomBytes(16).toString('hex')
      }
    });
    res.status(201).json(item);
  } catch (error) {
    next(error);
  }
});

// GET by ID
router.get('/:id', verifyJWT, async (req: AuthRequest, res, next) => {
  try {
    const item = await prisma.model.findUniqueOrThrow({
      where: { id: req.params.id }
    });
    res.json(item);
  } catch (error) {
    next(error);
  }
});

// PUT - Update
router.put('/:id', verifyJWT, async (req: AuthRequest, res, next) => {
  try {
    const validated = updateSchema.parse(req.body);
    const item = await prisma.model.update({
      where: { id: req.params.id },
      data: validated
    });
    res.json(item);
  } catch (error) {
    next(error);
  }
});

// DELETE
router.delete('/:id', verifyJWT, async (req: AuthRequest, res, next) => {
  try {
    await prisma.model.delete({
      where: { id: req.params.id }
    });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;
```

### Error Handling Middleware

```typescript
app.use((error: any, req: Request, res: Response, next: NextFunction) => {
  console.error('❌ Error:', error);

  // Prisma errors
  if (error instanceof PrismaClientKnownRequestError) {
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Resource not found' });
    }
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Unique constraint violated' });
    }
  }

  // JWT errors
  if (error.name === 'JsonWebTokenError') {
    return res.status(401).json({ error: 'Invalid token' });
  }

  // Zod validation errors
  if (error instanceof z.ZodError) {
    return res.status(400).json({ error: error.errors });
  }

  // Default error
  const status = error.status || 500;
  const message = error.message || 'Internal server error';
  res.status(status).json({ error: message });
});
```

### Environment Variables

```env
# Database
DATABASE_URL="postgresql://user:pass@localhost:5432/db"

# Authentication
ACCESS_TOKEN_SECRET="$(openssl rand -base64 32)"
JWT_EXPIRY="24h"

# CORS
CORS_ORIGIN="http://localhost:3000"

# Server
PORT="4000"
NODE_ENV="development"

# Optional
REDIS_URL="redis://localhost:6379"
LOG_LEVEL="info"
```

---

## 🗄️ Database Development

### Schema Modifications

1. **Edit Schema**
```prisma
// packages/core/prisma/schema.prisma
model Owner {
  id        String   @id
  // ... existing fields
  notes     String?  // NEW field
}
```

2. **Create Migration**
```bash
pnpm --filter @property-manager/core exec prisma migrate dev --name "add_notes_to_owners"
```

3. **Review Migration File**
```sql
-- prisma/migrations/[timestamp]_add_notes_to_owners/migration.sql
ALTER TABLE "Owner" ADD COLUMN "notes" TEXT;
```

4. **Apply to Database**
```bash
pnpm db:migrate
```

5. **Generate Prisma Client**
```bash
pnpm db:generate
```

### Common Patterns

```typescript
// Find with relations
const owner = await prisma.owner.findUnique({
  where: { id: ownerId },
  include: { properties: true }
});

// Create with relations
const owner = await prisma.owner.create({
  data: {
    id: randomBytes(16).toString('hex'),
    firstName: 'John',
    properties: {
      connect: [{ id: propertyId }]
    }
  },
  include: { properties: true }
});

// Batch operations
await prisma.$transaction([
  prisma.owner.update({ where: { id: '1' }, data: { notes: 'Updated' } }),
  prisma.property.update({ where: { id: '2' }, data: { ownerId: '1' } })
]);

// Soft delete pattern
const owner = await prisma.owner.update({
  where: { id: ownerId },
  data: { deletedAt: new Date() }
});

// Search with filter
const owners = await prisma.owner.findMany({
  where: {
    OR: [
      { firstName: { contains: query, mode: 'insensitive' } },
      { lastName: { contains: query, mode: 'insensitive' } },
      { email: { contains: query, mode: 'insensitive' } }
    ]
  }
});
```

---

## ✅ Testing Strategy

### Unit Tests (Backend)

```typescript
// services/api-gateway/__tests__/routes/owners.test.ts
import request from 'supertest';
import app from '../../src/index';
import { prismaMock } from '../mocks/prisma';

describe('POST /api/owners', () => {
  it('should create owner with valid data', async () => {
    prismaMock.owner.create.mockResolvedValue({
      id: '123',
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com'
    });

    const response = await request(app)
      .post('/api/owners')
      .set('Authorization', `Bearer ${validToken}`)
      .send({
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com'
      });

    expect(response.status).toBe(201);
    expect(response.body.firstName).toBe('John');
  });

  it('should reject invalid email', async () => {
    const response = await request(app)
      .post('/api/owners')
      .set('Authorization', `Bearer ${validToken}`)
      .send({
        firstName: 'John',
        lastName: 'Doe',
        email: 'invalid-email'
      });

    expect(response.status).toBe(400);
  });
});
```

### Frontend Component Tests

```typescript
// apps/web/__tests__/components/PropertyCard.test.tsx
import { render, screen } from '@testing-library/react';
import { PropertyCard } from '@/components/PropertyCard';

describe('PropertyCard', () => {
  it('renders property information', () => {
    const property = {
      id: '1',
      name: 'Beach House',
      price: 150
    };

    render(<PropertyCard property={property} />);
    
    expect(screen.getByText('Beach House')).toBeInTheDocument();
    expect(screen.getByText('$150')).toBeInTheDocument();
  });

  it('calls onEdit when edit button clicked', () => {
    const onEdit = jest.fn();
    const property = { id: '1', name: 'House', price: 100 };

    render(<PropertyCard property={property} onEdit={onEdit} />);
    
    const editButton = screen.getByRole('button', { name: /edit/i });
    editButton.click();
    
    expect(onEdit).toHaveBeenCalledWith('1');
  });
});
```

### Integration Tests

```typescript
// Test full flow: Login -> Create Owner -> List Owners
it('should allow authenticated user to create and list owners', async () => {
  // 1. Login
  const loginRes = await request(app).post('/api/auth/login').send({
    email: 'admin@example.com',
    password: 'Admin123!'
  });
  const token = loginRes.body.accessToken;

  // 2. Create owner
  const createRes = await request(app)
    .post('/api/owners')
    .set('Authorization', `Bearer ${token}`)
    .send({ firstName: 'John', lastName: 'Doe' });
  expect(createRes.status).toBe(201);

  // 3. List owners
  const listRes = await request(app)
    .get('/api/owners')
    .set('Authorization', `Bearer ${token}`);
  expect(listRes.body).toContainEqual(createRes.body);
});
```

---

## ⚡ Performance Guidelines

### Database Queries

```typescript
// ✓ Use pagination
router.get('/owners', async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;

  const owners = await prisma.owner.findMany({
    skip: (page - 1) * limit,
    take: limit,
    include: { properties: true }
  });

  res.json({ data: owners, page, limit });
});

// ✓ Select only needed fields
const owner = await prisma.owner.findUnique({
  where: { id },
  select: {
    id: true,
    firstName: true,
    lastName: true,
    properties: true
  }
});

// ✗ Avoid N+1 queries
owners.forEach(owner => {
  // Don't do this in a loop:
  const properties = prisma.property.findMany({ where: { ownerId: owner.id } });
});

// ✓ Use include/select instead
const owners = await prisma.owner.findMany({
  include: { properties: true }
});
```

### Frontend Performance

```typescript
// ✓ Lazy load components
const PropertyForm = dynamic(() => import('./PropertyForm'), {
  loading: () => <div>Loading...</div>
});

// ✓ Memoize expensive computations
const memoizedOwners = useMemo(() => {
  return owners.filter(o => o.active).sort((a, b) => a.name.localeCompare(b.name));
}, [owners]);

// ✓ Debounce search
const [search, setSearch] = useState('');
const debouncedSearch = useDebounce(search, 300);

useEffect(() => {
  // Only fetch when debounced value changes
  if (debouncedSearch.length > 0) {
    fetchOwners(debouncedSearch);
  }
}, [debouncedSearch]);
```

### Caching Strategy

```typescript
// Redis caching in backend
async function getPropertyWithCache(propertyId: string) {
  // Try cache first
  const cached = await redis.get(`property:${propertyId}`);
  if (cached) return JSON.parse(cached);

  // If not in cache, fetch from DB
  const property = await prisma.property.findUnique({
    where: { id: propertyId }
  });

  // Store in cache for 1 hour
  await redis.setex(`property:${propertyId}`, 3600, JSON.stringify(property));
  return property;
}

// Invalidate cache on update
router.put('/properties/:id', async (req, res) => {
  const updated = await prisma.property.update({...});
  await redis.del(`property:${req.params.id}`);
  res.json(updated);
});
```

---

## 🔒 Security Practices

### Authentication

```typescript
// ✓ Hash passwords with bcrypt
import bcrypt from 'bcryptjs';

const hashedPassword = await bcrypt.hash(password, 10);

// Verify
const isValid = await bcrypt.compare(password, hashedPassword);

// ✓ JWT with expiry
const token = jwt.sign(
  { userId, accountId, role },
  process.env.ACCESS_TOKEN_SECRET,
  { expiresIn: '24h' }
);
```

### Input Validation

```typescript
// ✓ Always validate and sanitize
import { z } from 'zod';

const createOwnerSchema = z.object({
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  email: z.string().email().optional(),
  phone: z.string().regex(/^\+?[0-9\s\-()]+$/).optional()
});

router.post('/owners', (req, res) => {
  const result = createOwnerSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ errors: result.error.flatten() });
  }
  // Process result.data
});
```

### CORS & Security Headers

```typescript
import cors from 'cors';
import helmet from 'helmet';

app.use(helmet()); // Security headers
app.use(cors({
  origin: process.env.CORS_ORIGIN,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE']
}));
```

### SQL Injection Prevention

```typescript
// ✓ Prisma uses parameterized queries
const user = await prisma.user.findUnique({
  where: { email: userInput } // Safe, parameterized
});

// ✗ Avoid raw queries
// const result = await prisma.$queryRaw(`SELECT * FROM users WHERE email = '${userInput}'`);
```

### Sensitive Data

```typescript
// ✓ Don't expose in responses
export function sanitizeUser(user: User) {
  const { password, ...safe } = user;
  return safe;
}

// ✓ Log without sensitive data
console.log('User login:', { userId: user.id, email: user.email });
// NOT: console.log('User login:', { userId, email, password });
```

---

## 📚 Additional Resources

- TypeScript Handbook: https://www.typescriptlang.org/docs/
- Prisma Best Practices: https://www.prisma.io/docs/guides/best-practices
- OWASP Security: https://owasp.org/
- REST API Best Practices: https://restfulapi.net/

---

**Last Updated**: 2026-06-11  
**Maintained By**: Development Team
