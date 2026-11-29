import { Router, type NextFunction, type Request, type Response } from 'express';
import type { AuthType, LanguageCode } from '../../shared/types';
import {
  detectIdentifierType,
  isValidBase64String,
  normalizeIndianPhone,
  normalizeUsername,
  signSessionToken,
  validatePasswordStrength,
  verifyPasswordScrypt,
  verifySessionToken,
  type SessionTokenPayload,
} from '../services/authCrypto';
import {
  createUserAccount,
  findUserById,
  findUserByIdentifier,
  getAuthSecrets,
  toPublicAuthUser,
} from '../services/authStore';

export interface AuthenticatedRequest extends Request {
  authSession?: SessionTokenPayload;
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  const { sessionSecret } = getAuthSecrets();
  const payload = verifySessionToken(token, sessionSecret);
  if (!payload) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  const user = findUserById(payload.sub);
  if (!user) {
    res.status(401).json({ error: 'Account not found. Please sign in again.' });
    return;
  }
  req.authSession = payload;
  next();
}

const authRouter = Router();

authRouter.post('/register', (req: Request, res: Response) => {
  const body = (req.body || {}) as {
    authType?: AuthType;
    identifier?: string;
    password?: string;
    displayName?: string;
    language?: LanguageCode;
    encryptionSalt?: string;
  };

  const authType: AuthType = body.authType === 'username' ? 'username' : 'phone';
  const rawIdentifier = String(body.identifier || '');
  const password = String(body.password || '');
  const encryptionSalt = String(body.encryptionSalt || '');

  const normalized =
    authType === 'phone'
      ? normalizeIndianPhone(rawIdentifier)
      : normalizeUsername(rawIdentifier);

  if (!normalized) {
    res.status(400).json({
      code: authType === 'phone' ? 'INVALID_PHONE' : 'INVALID_USERNAME',
      error:
        authType === 'phone'
          ? 'Please enter a valid 10-digit Indian mobile number.'
          : 'Username must be 3–24 characters using lowercase letters, numbers, or underscore (_).',
    });
    return;
  }

  const pwdErr = validatePasswordStrength(password);
  if (pwdErr) {
    res.status(400).json({ code: 'WEAK_PASSWORD', error: pwdErr });
    return;
  }

  if (!isValidBase64String(encryptionSalt, 16, 128)) {
    res.status(400).json({
      code: 'INVALID_SALT',
      error: 'Missing valid encryption salt. Please refresh and try again.',
    });
    return;
  }

  const validLang: LanguageCode =
    body.language === 'mr' || body.language === 'hi' ? body.language : 'en';

  const created = createUserAccount({
    authType,
    normalizedIdentifier: normalized,
    password,
    displayName: typeof body.displayName === 'string' ? body.displayName : undefined,
    language: validLang,
    encryptionSalt,
  });

  if (created.conflict || !created.user) {
    res.status(409).json({
      code: authType === 'phone' ? 'PHONE_EXISTS' : 'USERNAME_EXISTS',
      error:
        authType === 'phone'
          ? 'This phone number is already registered. Please sign in instead.'
          : 'This username is already taken. Try adding a village name or number (e.g. sunita_mulshi).',
    });
    return;
  }

  const { sessionSecret } = getAuthSecrets();
  const token = signSessionToken(
    {
      sub: created.user.userId,
      authType: created.user.authType,
      maskedIdentifier: created.user.maskedIdentifier,
      displayName: created.user.displayName,
      isDemo: created.user.isDemo,
    },
    sessionSecret
  );

  res.status(201).json({
    token,
    user: toPublicAuthUser(created.user),
  });
});

authRouter.post('/login', (req: Request, res: Response) => {
  const body = (req.body || {}) as {
    authType?: AuthType;
    identifier?: string;
    password?: string;
  };

  const rawIdentifier = String(body.identifier || '');
  const password = String(body.password || '');

  if (!rawIdentifier.trim() || !password) {
    res.status(400).json({
      code: 'MISSING_FIELDS',
      error: 'Please enter your phone number or username and password.',
    });
    return;
  }

  const resolvedType: AuthType =
    body.authType === 'phone' || body.authType === 'username'
      ? body.authType
      : detectIdentifierType(rawIdentifier);

  const normalized =
    resolvedType === 'phone'
      ? normalizeIndianPhone(rawIdentifier)
      : normalizeUsername(rawIdentifier);

  if (!normalized) {
    res.status(401).json({
      code: 'INVALID_CREDENTIALS',
      error: 'Incorrect phone/username or password. Please check and try again.',
    });
    return;
  }

  const record = findUserByIdentifier(resolvedType, normalized);
  if (!record || !verifyPasswordScrypt(password, record.passwordHash)) {
    res.status(401).json({
      code: 'INVALID_CREDENTIALS',
      error: 'Incorrect phone/username or password. Please check and try again.',
    });
    return;
  }

  const { sessionSecret } = getAuthSecrets();
  const token = signSessionToken(
    {
      sub: record.userId,
      authType: record.authType,
      maskedIdentifier: record.maskedIdentifier,
      displayName: record.displayName,
      isDemo: record.isDemo,
    },
    sessionSecret
  );

  res.json({
    token,
    user: toPublicAuthUser(record),
  });
});

authRouter.get('/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const user = req.authSession ? findUserById(req.authSession.sub) : null;
  if (!user) {
    res.status(401).json({ error: 'Session expired. Please sign in again.' });
    return;
  }
  res.json({ user: toPublicAuthUser(user) });
});

authRouter.post('/logout', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

export default authRouter;
