import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';

const router = Router();
const prisma = new PrismaClient();

function getAccountId(req: any): string | null {
  const auth = req.headers.authorization;
  if (!auth) return null;
  try {
    const decoded: any = jwt.verify(auth.split(' ')[1], process.env.ACCESS_TOKEN_SECRET!);
    return decoded.accountId;
  } catch {
    return null;
  }
}

// GET /api/tickets  (tutti i ticket dell'account, ordine crescente per data)
// query: ?propertyId=&category=&status=
router.get('/', async (req, res) => {
  const accountId = getAccountId(req);
  if (!accountId) return res.status(401).json({ error: 'Non autorizzato' });

  const { propertyId, category, status } = req.query as Record<string, string>;

  const where: any = {
    property: { accountId },
  };
  if (propertyId) where.propertyId = propertyId;
  if (category)   where.category   = category;
  if (status)     where.status     = status;

  const tickets = await prisma.maintenance_tickets.findMany({
    where,
    include: { property: { select: { internalName: true, city: true } } },
    orderBy: { reportedAt: 'asc' },
  });
  res.json(tickets);
});

// POST /api/tickets
router.post('/', async (req, res) => {
  const accountId = getAccountId(req);
  if (!accountId) return res.status(401).json({ error: 'Non autorizzato' });

  const { propertyId, title, description, category, preset, priority } = req.body;
  if (!propertyId || !title || !description || !category) {
    return res.status(400).json({ error: 'Campi obbligatori mancanti' });
  }

  const property = await prisma.properties.findFirst({ where: { id: propertyId, accountId } });
  if (!property) return res.status(403).json({ error: 'Proprietà non accessibile' });

  const ticket = await prisma.maintenance_tickets.create({
    data: {
      propertyId,
      title: title.trim(),
      description: description.trim(),
      category,
      preset: preset ?? null,
      priority: priority ?? 'media',
      status: 'aperto',
    },
    include: { property: { select: { internalName: true, city: true } } },
  });
  res.status(201).json(ticket);
});

// PATCH /api/tickets/:id  (aggiorna status / notes)
router.patch('/:id', async (req, res) => {
  const accountId = getAccountId(req);
  if (!accountId) return res.status(401).json({ error: 'Non autorizzato' });

  const ticket = await prisma.maintenance_tickets.findUnique({
    where: { id: req.params.id },
    include: { property: true },
  });
  if (!ticket) return res.status(404).json({ error: 'Ticket non trovato' });
  if (ticket.property.accountId !== accountId) return res.status(403).json({ error: 'Non autorizzato' });

  const { status, notes, priority } = req.body;
  const data: any = {};
  if (status)   data.status   = status;
  if (notes !== undefined) data.notes = notes;
  if (priority) data.priority = priority;
  if (status === 'risolto' && ticket.status !== 'risolto') data.resolvedAt = new Date();
  if (status && status !== 'risolto') data.resolvedAt = null;

  const updated = await prisma.maintenance_tickets.update({
    where: { id: req.params.id },
    data,
    include: { property: { select: { internalName: true, city: true } } },
  });
  res.json(updated);
});

// DELETE /api/tickets/:id
router.delete('/:id', async (req, res) => {
  const accountId = getAccountId(req);
  if (!accountId) return res.status(401).json({ error: 'Non autorizzato' });

  const ticket = await prisma.maintenance_tickets.findUnique({
    where: { id: req.params.id },
    include: { property: true },
  });
  if (!ticket) return res.status(404).json({ error: 'Non trovato' });
  if (ticket.property.accountId !== accountId) return res.status(403).json({ error: 'Non autorizzato' });

  await prisma.maintenance_tickets.delete({ where: { id: req.params.id } });
  res.status(204).send();
});

export { router as ticketsRouter };
