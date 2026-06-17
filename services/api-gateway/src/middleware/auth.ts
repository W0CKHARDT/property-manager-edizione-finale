import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export function authenticate(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Non autorizzato: token mancante' });
  }
  try {
    const payload = jwt.verify(auth.split(' ')[1], process.env.ACCESS_TOKEN_SECRET!) as any;
    req.user = { userId: payload.userId, accountId: payload.accountId, role: payload.role };
    next();
  } catch {
    return res.status(401).json({ error: 'Token non valido o scaduto' });
  }
}

export function requireRole(...roles: Array<'ADMIN' | 'MANAGER' | 'VIEWER'>) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ error: 'Non autenticato' });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: `Permessi insufficienti. Richiesto: ${roles.join(' o ')}` });
    }
    next();
  };
}
