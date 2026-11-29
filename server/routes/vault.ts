import { Router, type Response } from 'express';
import { isValidBase64String } from '../services/authCrypto';
import { getEncryptedVaultForUser, putEncryptedVaultForUser } from '../services/authStore';
import { requireAuth, type AuthenticatedRequest } from './auth';

const vaultRouter = Router();

vaultRouter.use(requireAuth);

vaultRouter.get('/', (req: AuthenticatedRequest, res: Response) => {
  const userId = req.authSession?.sub;
  if (!userId) {
    res.status(401).json({ error: 'Unauthorized.' });
    return;
  }
  const envelope = getEncryptedVaultForUser(userId);
  if (!envelope) {
    res.json({ vault: null });
    return;
  }
  res.json({ vault: envelope });
});

vaultRouter.put('/', (req: AuthenticatedRequest, res: Response) => {
  const userId = req.authSession?.sub;
  if (!userId) {
    res.status(401).json({ error: 'Unauthorized.' });
    return;
  }

  const body = (req.body || {}) as Record<string, unknown>;
  const allowedKeys = new Set(['encryptedPayload', 'iv', 'schemaVersion', 'updatedAtISO']);
  const keys = Object.keys(body);

  // Zero-Knowledge Guardrail: Strictly reject any plaintext fields
  for (const key of keys) {
    if (!allowedKeys.has(key)) {
      res.status(400).json({
        error: 'Zero-knowledge policy violation: server accepts encrypted ciphertext envelopes only.',
      });
      return;
    }
  }

  const { encryptedPayload, iv, updatedAtISO } = body;

  if (!isValidBase64String(encryptedPayload, 16, 650_000) || !isValidBase64String(iv, 12, 48)) {
    res.status(400).json({
      error: 'Invalid encrypted vault envelope. Expected base64 encryptedPayload and 12-byte iv.',
    });
    return;
  }

  const saved = putEncryptedVaultForUser(userId, {
    encryptedPayload: encryptedPayload as string,
    iv: iv as string,
    schemaVersion: '2.0',
    updatedAtISO:
      typeof updatedAtISO === 'string' && updatedAtISO.length >= 10 && updatedAtISO.length <= 40
        ? updatedAtISO
        : new Date().toISOString(),
  });

  res.json({
    ok: true,
    updatedAtISO: saved.updatedAtISO,
    schemaVersion: saved.schemaVersion,
  });
});

export default vaultRouter;
