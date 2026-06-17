import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const router = Router();
const prisma = new PrismaClient();

const UPLOAD_DIR = path.resolve(__dirname, '../../uploads/documents');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB
  fileFilter: (_req, file, cb) => {
    const allowed = ['.pdf', '.png', '.jpg', '.jpeg', '.dwg', '.doc', '.docx'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) return cb(null, true);
    cb(new Error('Tipo file non supportato'));
  },
});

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

// GET /api/documents/file/:id — DEVE stare prima di /:propertyId altrimenti Express lo cattura come propertyId="file"
router.get('/file/:id', async (req, res) => {
  const accountId = getAccountIdFromToken(req);
  if (!accountId) return res.status(401).json({ error: 'Non autorizzato' });

  const doc = await prisma.documents.findUnique({
    where: { id: req.params.id },
    include: { property: true },
  });
  if (!doc) return res.status(404).json({ error: 'Documento non trovato' });
  if (doc.property.accountId !== accountId) return res.status(403).json({ error: 'Non autorizzato' });

  if (!fs.existsSync(doc.filePath)) return res.status(404).json({ error: 'File non trovato su disco' });
  res.download(doc.filePath, doc.fileName);
});

// GET /api/documents/:propertyId
router.get('/:propertyId', async (req, res) => {
  const accountId = getAccountIdFromToken(req);
  if (!accountId) return res.status(401).json({ error: 'Non autorizzato' });

  const { propertyId } = req.params;
  const property = await prisma.properties.findFirst({ where: { id: propertyId, accountId } });
  if (!property) return res.status(403).json({ error: 'Proprietà non accessibile' });

  const docs = await prisma.documents.findMany({
    where: { propertyId },
    orderBy: { uploadedAt: 'desc' },
  });
  res.json(docs);
});

// POST /api/documents — multipart/form-data: file + propertyId + fileType
router.post('/', upload.single('file'), async (req: any, res) => {
  const accountId = getAccountIdFromToken(req);
  if (!accountId) return res.status(401).json({ error: 'Non autorizzato' });
  if (!req.file) return res.status(400).json({ error: 'Nessun file caricato' });

  const { propertyId, fileType } = req.body;
  if (!propertyId || !fileType) {
    fs.unlinkSync(req.file.path);
    return res.status(400).json({ error: 'propertyId e fileType sono obbligatori' });
  }

  const property = await prisma.properties.findFirst({ where: { id: propertyId, accountId } });
  if (!property) {
    fs.unlinkSync(req.file.path);
    return res.status(403).json({ error: 'Proprietà non accessibile' });
  }

  const doc = await prisma.documents.create({
    data: {
      propertyId,
      fileName: req.file.originalname,
      fileType,
      filePath: req.file.path,
      mimeType: req.file.mimetype,
      size: req.file.size,
    },
  });
  res.status(201).json(doc);
});

// DELETE /api/documents/:id
router.delete('/:id', async (req, res) => {
  const accountId = getAccountIdFromToken(req);
  if (!accountId) return res.status(401).json({ error: 'Non autorizzato' });

  const doc = await prisma.documents.findUnique({
    where: { id: req.params.id },
    include: { property: true },
  });
  if (!doc) return res.status(404).json({ error: 'Non trovato' });
  if (doc.property.accountId !== accountId) return res.status(403).json({ error: 'Non autorizzato' });

  if (fs.existsSync(doc.filePath)) fs.unlinkSync(doc.filePath);
  await prisma.documents.delete({ where: { id: req.params.id } });
  res.status(204).send();
});

export { router as documentsRouter };
