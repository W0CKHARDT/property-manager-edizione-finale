import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient, Prisma } from '@prisma/client';
import { randomBytes } from 'crypto';

const router = Router();
const prisma = new PrismaClient();

router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email e password sono obbligatorie' });
  }

  try {
    const user = await prisma.users.findUnique({
      where: { email: String(email).toLowerCase().trim() },
    });

    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'Credenziali non valide' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Credenziali non valide' });
    }

    await prisma.users.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const token = jwt.sign(
      { userId: user.id, accountId: user.accountId, role: user.role },
      process.env.ACCESS_TOKEN_SECRET!,
      { expiresIn: '1d' }
    );

    res.json({
      accessToken: token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        accountId: user.accountId,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    if (error instanceof Prisma.PrismaClientInitializationError) {
      return res.status(503).json({
        error: 'Database non disponibile. Avvia Postgres con: docker compose up -d',
      });
    }
    res.status(500).json({ error: 'Errore interno del server' });
  }
});

router.post('/register', async (req, res) => {
  const { email, password, firstName, lastName, companyName } = req.body;

  // Validazione base
  if (!email || !password || !firstName || !lastName) {
    return res.status(400).json({ error: 'Email, password, firstName e lastName sono obbligatori' });
  }

  if (password.length < 8) {
    return res.status(400).json({ error: 'Password deve contenere almeno 8 caratteri' });
  }

  try {
    // Verifica se email esiste già
    const existingUser = await prisma.users.findUnique({
      where: { email: String(email).toLowerCase().trim() },
    });

    if (existingUser) {
      return res.status(409).json({ error: 'Email già registrata' });
    }

    // Crea account
    const accountId = randomBytes(16).toString('hex');
    const account = await prisma.accounts.create({
      data: {
        id: accountId,
        email: String(email).toLowerCase().trim(),
        companyName: String(companyName) || 'My Company',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });

    // Crea user
    const hashedPassword = await bcrypt.hash(password, 10);
    const userId = randomBytes(16).toString('hex');

    const user = await prisma.users.create({
      data: {
        id: userId,
        email: String(email).toLowerCase().trim(),
        passwordHash: hashedPassword,
        firstName: String(firstName),
        lastName: String(lastName),
        role: 'ADMIN',
        accountId: account.id,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });

    // Genera token
    const token = jwt.sign(
      { userId: user.id, accountId: user.accountId, role: user.role },
      process.env.ACCESS_TOKEN_SECRET!,
      { expiresIn: '1d' }
    );

    res.status(201).json({
      accessToken: token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        accountId: user.accountId,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    });
  } catch (error) {
    console.error('Register error:', error);
    if (error instanceof Prisma.PrismaClientInitializationError) {
      return res.status(503).json({
        error: 'Database non disponibile',
      });
    }
    res.status(500).json({ error: 'Errore nella registrazione' });
  }
});

export { router as authRouter };