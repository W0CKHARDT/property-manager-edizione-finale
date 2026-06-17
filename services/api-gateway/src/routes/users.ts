import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';
import { authenticate, requireRole } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Tutte le route utenti richiedono autenticazione + ruolo ADMIN
router.use(authenticate, requireRole('ADMIN'));

// GET /api/users — lista tutti gli utenti dell'account
router.get('/', async (req: Request, res: Response) => {
  const users = await prisma.users.findMany({
    where: { accountId: req.user!.accountId },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      isActive: true,
      lastLoginAt: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'asc' },
  });
  res.json(users);
});

// POST /api/users — crea un nuovo utente nell'account
router.post('/', async (req: Request, res: Response) => {
  const { email, password, firstName, lastName, role } = req.body;

  if (!email || !password || !firstName || !lastName || !role) {
    return res.status(400).json({ error: 'Tutti i campi sono obbligatori' });
  }
  if (!['ADMIN', 'MANAGER', 'VIEWER'].includes(role)) {
    return res.status(400).json({ error: 'Ruolo non valido' });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password minimo 8 caratteri' });
  }

  const existing = await prisma.users.findUnique({ where: { email: email.toLowerCase().trim() } });
  if (existing) return res.status(409).json({ error: 'Email già registrata' });

  const user = await prisma.users.create({
    data: {
      id: randomBytes(16).toString('hex'),
      accountId: req.user!.accountId,
      email: email.toLowerCase().trim(),
      passwordHash: await bcrypt.hash(password, 10),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      role,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    select: { id: true, email: true, firstName: true, lastName: true, role: true, isActive: true, createdAt: true },
  });
  res.status(201).json(user);
});

// PATCH /api/users/:id — modifica ruolo o stato attivo
router.patch('/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  if (id === req.user!.userId) {
    return res.status(400).json({ error: 'Non puoi modificare il tuo stesso account da qui' });
  }

  const target = await prisma.users.findFirst({ where: { id, accountId: req.user!.accountId } });
  if (!target) return res.status(404).json({ error: 'Utente non trovato' });

  const { role, isActive, password } = req.body;
  const data: any = { updatedAt: new Date() };
  if (role && ['ADMIN', 'MANAGER', 'VIEWER'].includes(role)) data.role = role;
  if (typeof isActive === 'boolean') data.isActive = isActive;
  if (password) {
    if (password.length < 8) return res.status(400).json({ error: 'Password minimo 8 caratteri' });
    data.passwordHash = await bcrypt.hash(password, 10);
  }

  const updated = await prisma.users.update({
    where: { id },
    data,
    select: { id: true, email: true, firstName: true, lastName: true, role: true, isActive: true, createdAt: true },
  });
  res.json(updated);
});

// DELETE /api/users/:id — disattiva (non elimina per sicurezza)
router.delete('/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  if (id === req.user!.userId) return res.status(400).json({ error: 'Non puoi disattivare te stesso' });

  const target = await prisma.users.findFirst({ where: { id, accountId: req.user!.accountId } });
  if (!target) return res.status(404).json({ error: 'Utente non trovato' });

  await prisma.users.update({ where: { id }, data: { isActive: false, updatedAt: new Date() } });
  res.status(204).send();
});

export { router as usersRouter };
