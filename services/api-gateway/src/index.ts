import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import jwt from 'jsonwebtoken';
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
import { importBookingProperties } from './services/bookingImportService';

// Carica .env dalla root del monorepo, poi override locali in api-gateway
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const requiredEnv = ['DATABASE_URL', 'ACCESS_TOKEN_SECRET'] as const;
for (const key of requiredEnv) {
  if (!process.env[key]) {
    console.error(`❌ Variabile d'ambiente mancante: ${key}`);
    console.error('   Crea services/api-gateway/.env o aggiorna .env nella root del monorepo.');
    process.exit(1);
  }
}

const app = express();
const PORT = process.env.PORT || 4000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:3000';

app.use(cors({ origin: CORS_ORIGIN, credentials: true }));
app.use(express.json({ limit: '10mb' }));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

app.use('/api/auth', authRouter);
app.use('/api/properties', propertiesRouter);
app.use('/api/availability', availabilityRouter);
app.use('/api/bookings', bookingsRouter);
app.use('/api/platforms', platformAuthRouter);
app.use('/api/maintenance', maintenanceRouter);
app.use('/api/guests', guestsRouter);
app.use('/api/owners', ownersRouter);
app.use('/api/export/calendar', exportCalendarRouter);
app.use('/api/documents', documentsRouter);
app.use('/api/tickets', ticketsRouter);

app.post('/api/admin/import-booking-properties', async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'Non autorizzato' });
  const token = authHeader.split(' ')[1];
  const decoded: any = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET!);
  
  const result = await importBookingProperties(decoded.accountId);
  res.json(result);
});

// Endpoint di sincronizzazione (mock)
app.post('/api/sync/run', async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'Non autorizzato' });
  const token = authHeader.split(' ')[1];
  let accountId = '';
  try {
    const decoded: any = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET!);
    accountId = decoded.accountId;
  } catch (err) {
    return res.status(401).json({ error: 'Token non valido' });
  }

  console.log(`🔁 Sync avviata per account ${accountId} (mock)`);
  // Qui in futuro chiameremo il vero servizio
  res.json({ ok: true, message: 'Sync mock eseguita' });
});

// Global Error Handler Middleware
app.use((err: any, req: any, res: any, next: any) => {
  console.error('❌ Server Error:', err);
  const status = err.status || 500;
  const message = err.message || 'Errore interno del server';
  res.status(status).json({ error: message, status });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});