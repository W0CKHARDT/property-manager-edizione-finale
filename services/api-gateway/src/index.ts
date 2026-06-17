import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { authRouter } from './routes/auth';
import { propertiesRouter } from './routes/properties';
import { availabilityRouter } from './routes/availability';
import { bookingsRouter } from './routes/bookings';
import { platformAuthRouter } from './routes/platformauth';
import { maintenanceRouter } from './routes/maintenance';
import { guestsRouter } from './routes/guests';
import { ownersRouter } from './routes/owners';
import { exportCalendarRouter } from './routes/exportCalendar';
import { documentsRouter } from './routes/documents';
import { ticketsRouter } from './routes/tickets';
import { usersRouter } from './routes/users';
import { authenticate, requireRole } from './middleware/auth';
import { importBookingProperties } from './services/bookingImportService';

dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const requiredEnv = ['DATABASE_URL', 'ACCESS_TOKEN_SECRET'] as const;
for (const key of requiredEnv) {
  if (!process.env[key]) {
    console.error(`Variabile d'ambiente mancante: ${key}`);
    process.exit(1);
  }
}

const app = express();
const PORT = process.env.PORT || 4000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:3000';

app.use(cors({ origin: CORS_ORIGIN, credentials: true }));
app.use(express.json({ limit: '10mb' }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Pubbliche
app.use('/api/auth', authRouter);

// Autenticate (auth gestita internamente da ogni route con getAccountIdFromToken)
app.use('/api/properties',      propertiesRouter);
app.use('/api/availability',    availabilityRouter);
app.use('/api/bookings',        bookingsRouter);
app.use('/api/maintenance',     maintenanceRouter);
app.use('/api/guests',          guestsRouter);
app.use('/api/owners',          ownersRouter);
app.use('/api/export/calendar', exportCalendarRouter);
app.use('/api/documents',       documentsRouter);
app.use('/api/tickets',         ticketsRouter);

// Solo ADMIN (middleware applicato nella route stessa per /api/users)
app.use('/api/users', usersRouter);

// Solo ADMIN — integrazioni piattaforme
app.use('/api/platforms', authenticate, requireRole('ADMIN'), platformAuthRouter);

// Solo ADMIN — import e sync
app.post('/api/admin/import-booking-properties',
  authenticate, requireRole('ADMIN'),
  async (req, res) => {
    const result = await importBookingProperties(req.user!.accountId);
    res.json(result);
  }
);

app.post('/api/sync/run',
  authenticate, requireRole('ADMIN', 'MANAGER'),
  async (req, res) => {
    console.log(`Sync avviata per account ${req.user!.accountId} (mock)`);
    res.json({ ok: true, message: 'Sync mock eseguita' });
  }
);

app.use((err: any, _req: any, res: any, _next: any) => {
  console.error('Server Error:', err);
  res.status(err.status || 500).json({ error: err.message || 'Errore interno del server' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
