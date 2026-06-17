import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';
import { randomBytes } from 'crypto';

const router = Router();
const prisma = new PrismaClient();

function getAccountIdFromToken(req: any): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader) return null;
  const token = authHeader.split(' ')[1];
  try {
    const decoded: any = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET!);
    return decoded.accountId;
  } catch {
    return null;
  }
}

// GET /api/owners - Lista proprietari dell'account
router.get('/', async (req, res) => {
  const accountId = getAccountIdFromToken(req);
  if (!accountId) return res.status(401).json({ error: 'Non autorizzato' });

  try {
    const owners = await prisma.owners.findMany({
      where: { accountId },
      include: {
        properties: {
          select: { id: true, internalName: true, city: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(owners);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Errore nel caricamento proprietari' });
  }
});

// GET /api/owners/:id - Dettagli proprietario
router.get('/:id', async (req, res) => {
  const accountId = getAccountIdFromToken(req);
  if (!accountId) return res.status(401).json({ error: 'Non autorizzato' });

  const { id } = req.params;

  try {
    const owner = await prisma.owners.findFirst({
      where: { id, accountId },
      include: {
        properties: {
          select: { id: true, internalName: true, city: true, basePrice: true },
        },
      },
    });
    if (!owner) return res.status(404).json({ error: 'Proprietario non trovato' });
    res.json(owner);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Errore nel caricamento proprietario' });
  }
});

// POST /api/owners - Crea proprietario
router.post('/', async (req, res) => {
  const accountId = getAccountIdFromToken(req);
  if (!accountId) return res.status(401).json({ error: 'Non autorizzato' });

  const { firstName, lastName, email, phone, mobile, notes } = req.body;

  if (!firstName || !lastName) {
    return res.status(400).json({ error: 'Nome e cognome obbligatori' });
  }

  try {
    const owner = await prisma.owners.create({
      data: {
        id: randomBytes(8).toString('hex'),
        accountId,
        firstName: String(firstName),
        lastName: String(lastName),
        email: email ? String(email) : null,
        phone: phone ? String(phone) : null,
        mobile: mobile ? String(mobile) : null,
        notes: notes ? String(notes) : null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });
    res.status(201).json(owner);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Errore nella creazione proprietario' });
  }
});

// PUT /api/owners/:id - Aggiorna proprietario
router.put('/:id', async (req, res) => {
  const accountId = getAccountIdFromToken(req);
  if (!accountId) return res.status(401).json({ error: 'Non autorizzato' });

  const { id } = req.params;
  const owner = await prisma.owners.findFirst({
    where: { id, accountId },
  });
  if (!owner) return res.status(404).json({ error: 'Proprietario non trovato' });

  const { firstName, lastName, email, phone, mobile, notes } = req.body;

  try {
    const updated = await prisma.owners.update({
      where: { id },
      data: {
        ...(firstName && { firstName: String(firstName) }),
        ...(lastName && { lastName: String(lastName) }),
        ...(email !== undefined && { email: email ? String(email) : null }),
        ...(phone !== undefined && { phone: phone ? String(phone) : null }),
        ...(mobile !== undefined && { mobile: mobile ? String(mobile) : null }),
        ...(notes !== undefined && { notes: notes ? String(notes) : null }),
        updatedAt: new Date(),
      },
    });
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Errore nell\'aggiornamento proprietario' });
  }
});

// DELETE /api/owners/:id - Elimina proprietario
router.delete('/:id', async (req, res) => {
  const accountId = getAccountIdFromToken(req);
  if (!accountId) return res.status(401).json({ error: 'Non autorizzato' });

  const { id } = req.params;
  const owner = await prisma.owners.findFirst({
    where: { id, accountId },
  });
  if (!owner) return res.status(404).json({ error: 'Proprietario non trovato' });

  try {
    // Rimuovi collezione dalla proprietà prima di eliminare proprietario
    await prisma.properties.updateMany({
      where: { ownerId: id },
      data: { ownerId: null },
    });

    await prisma.owners.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Errore nell\'eliminazione proprietario' });
  }
});

export { router as ownersRouter };
