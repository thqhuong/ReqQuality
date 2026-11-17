import { Request } from 'express';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
}

export interface AuthRequest extends Request {
  user: AuthUser;
}

export const publicUserSelect = { id: true, email: true, fullName: true } as const;
