import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';

const prisma = new PrismaClient();

async function main() {
  await prisma.$executeRaw`TRUNCATE TABLE accounts CASCADE`;

  const account = await prisma.accounts.create({
    data: {
      id: randomBytes(16).toString('hex'),
      email: 'admin@example.com',
      companyName: 'Property Manager Demo',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  });

  // ── Utenti demo ──────────────────────────────────────────────────────────
  const users = [
    {
      email: 'admin@example.com',
      password: 'Admin123!',
      firstName: 'Marco',
      lastName: 'Rossi',
      role: 'ADMIN' as const,
    },
    {
      email: 'manager@example.com',
      password: 'Manager123!',
      firstName: 'Giulia',
      lastName: 'Bianchi',
      role: 'MANAGER' as const,
    },
    {
      email: 'viewer@example.com',
      password: 'Viewer123!',
      firstName: 'Luca',
      lastName: 'Verdi',
      role: 'VIEWER' as const,
    },
  ];

  for (const u of users) {
    await prisma.users.create({
      data: {
        id: randomBytes(16).toString('hex'),
        email: u.email,
        passwordHash: await bcrypt.hash(u.password, 10),
        firstName: u.firstName,
        lastName: u.lastName,
        role: u.role,
        accountId: account.id,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });
  }

  // ── Proprietà demo ───────────────────────────────────────────────────────
  const properties = [
    { internalName: 'Casa al mare', city: 'Rimini',   basePrice: 150, maxGuests: 4, bedrooms: 2, bathrooms: 1 },
    { internalName: 'Appartamento centro', city: 'Milano', basePrice: 200, maxGuests: 2, bedrooms: 1, bathrooms: 1 },
    { internalName: 'Villa con piscina', city: 'Palermo', basePrice: 350, maxGuests: 8, bedrooms: 4, bathrooms: 3 },
  ];

  for (const p of properties) {
    await prisma.properties.create({
      data: {
        id: randomBytes(16).toString('hex'),
        internalName: p.internalName,
        city: p.city,
        basePrice: p.basePrice,
        maxGuests: p.maxGuests,
        bedrooms: p.bedrooms,
        bathrooms: p.bathrooms,
        accountId: account.id,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });
  }

  console.log('Seed completato!');
  console.log('');
  console.log('Credenziali demo:');
  console.log('  ADMIN   -> admin@example.com   / Admin123!');
  console.log('  MANAGER -> manager@example.com / Manager123!');
  console.log('  VIEWER  -> viewer@example.com  / Viewer123!');
}

main().catch(e => console.error(e)).finally(() => prisma.$disconnect());
