declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        accountId: string;
        role: 'ADMIN' | 'MANAGER' | 'VIEWER';
      };
    }
  }
}

export {};
