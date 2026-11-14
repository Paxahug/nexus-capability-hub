import { Request, Response, NextFunction } from 'express';
import { get, query, run } from '../db/database.js';
import { hashApiKey } from './credentials.js';

export interface AuthenticatedCaller {
  authenticated: boolean;
  role: 'admin' | 'client_app' | 'anonymous';
  clientAppId: string;
  clientApp?: {
    id: string;
    name: string;
    role: string;
    allowedCapabilities: string[];
    rateLimitPerMin: number;
    budgetUsd: number;
    totalSpendUsd: number;
  };
}

// In-memory sliding window rate limiter: clientAppId -> timestamp array
const rateLimitWindow = new Map<string, number[]>();

export function authenticateRequest(req: Request, res: Response, next: NextFunction) {
  const adminHeader = req.headers['x-admin-token'] as string;
  const authHeader = (req.headers['x-api-key'] as string) || (req.headers['authorization'] as string)?.replace('Bearer ', '');
  const rawKey = (adminHeader || authHeader || '').trim();

  if (!rawKey) {
    (req as any).caller = {
      authenticated: false,
      role: 'anonymous',
      clientAppId: 'anonymous',
      clientApp: undefined,
    } as AuthenticatedCaller;
    return next();
  }

  const keyHash = hashApiKey(rawKey);
  const app = get<any>(`
    SELECT id, name, role, allowed_capabilities, rate_limit_per_min, budget_usd, total_spend_usd
    FROM applications
    WHERE api_key_hash = ?
  `, [keyHash]);

  if (!app) {
    return res.status(401).json({
      error: 'Unauthorized: Khóa API không hợp lệ hoặc đã bị vô hiệu hóa.',
      code: 'INVALID_API_KEY',
    });
  }

  let allowedCaps: string[] = [];
  try {
    allowedCaps = JSON.parse(app.allowed_capabilities);
  } catch (_) {
    allowedCaps = ['*'];
  }

  (req as any).caller = {
    authenticated: true,
    role: app.role as any,
    clientAppId: app.id,
    clientApp: {
      id: app.id,
      name: app.name,
      role: app.role,
      allowedCapabilities: allowedCaps,
      rateLimitPerMin: app.rate_limit_per_min,
      budgetUsd: app.budget_usd,
      totalSpendUsd: app.total_spend_usd,
    },
  } as AuthenticatedCaller;

  next();
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const caller = (req as any).caller as AuthenticatedCaller;
  if (!caller || !caller.authenticated) {
    return res.status(401).json({
      error: 'Unauthorized: Yêu cầu xác thực. Vui lòng cung cấp X-API-Key hoặc Bearer token.',
      code: 'AUTH_REQUIRED',
    });
  }
  next();
}

export function requireRole(allowedRoles: ('admin' | 'client_app')[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const caller = (req as any).caller as AuthenticatedCaller;
    if (!caller || !caller.authenticated) {
      return res.status(401).json({ error: 'Unauthorized: Authentication required.' });
    }
    if (!allowedRoles.includes(caller.role as any)) {
      return res.status(403).json({
        error: `Forbidden: Yêu cầu quyền hạn [${allowedRoles.join(', ')}] để thực hiện hành động này.`,
        code: 'INSUFFICIENT_ROLE',
      });
    }
    next();
  };
}

export function enforceRateLimitAndBudget(req: Request, res: Response, next: NextFunction) {
  const caller = (req as any).caller as AuthenticatedCaller;
  if (!caller || !caller.authenticated || caller.role === 'admin') {
    return next();
  }

  const app = caller.clientApp;
  if (!app) return next();

  // 1. Budget enforcement
  if (app.totalSpendUsd >= app.budgetUsd) {
    return res.status(402).json({
      error: `Payment Required: Ứng dụng đã sử dụng hết hạn mức ngân sách ($${app.budgetUsd.toFixed(2)} USD). Chi tiêu hiện tại: $${app.totalSpendUsd.toFixed(4)}.`,
      code: 'BUDGET_EXCEEDED',
    });
  }

  // 2. Sliding window rate limit check
  const now = Date.now();
  const windowStart = now - 60000;
  const history = (rateLimitWindow.get(app.id) || []).filter((t) => t > windowStart);

  if (history.length >= app.rateLimitPerMin) {
    return res.status(429).json({
      error: `Too Many Requests: Vượt quá giới hạn tốc độ (${app.rateLimitPerMin} requests/phút). Vui lòng thử lại sau.`,
      code: 'RATE_LIMIT_EXCEEDED',
    });
  }

  history.push(now);
  rateLimitWindow.set(app.id, history);

  next();
}

export function verifyTenantAccess(caller: AuthenticatedCaller, resourceTenantId: string): boolean {
  if (caller.role === 'admin') return true;
  return caller.clientAppId === resourceTenantId;
}
