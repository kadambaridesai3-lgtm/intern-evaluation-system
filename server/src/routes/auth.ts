import crypto from 'node:crypto';
import { Router } from 'express';
import { getPrisma } from '../lib/prisma';
import { clearSessionCookie, hashPassword, setSessionCookie, signSession, verifyPassword, requireAuth, requireRole, type AuthUser } from '../auth';

const router = Router();

router.post('/login', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });
    const rows = await getPrisma().$queryRaw<Array<{ id: string; email: string; password_hash: string; full_name: string; role: string; active: boolean }>>`
      SELECT id, email, password_hash, full_name, role, active FROM users WHERE email = ${email} LIMIT 1
    `;
    const user = rows[0];
    if (!user || !user.active || !verifyPassword(password, user.password_hash)) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    const authUser: AuthUser = { id: user.id, email: user.email, full_name: user.full_name, role: user.role as AuthUser['role'] };
    setSessionCookie(res, signSession(authUser));
    res.json({ user: authUser });
  } catch (error) {
    console.error('Login failed:', error);
    res.status(500).json({ error: 'Login unavailable' });
  }
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: (req as typeof req & { auth: AuthUser }).auth });
});

router.post('/logout', (_req, res) => {
  clearSessionCookie(res);
  res.status(204).end();
});

router.post('/bootstrap-admin', async (req, res) => {
  const secret = process.env.BOOTSTRAP_SECRET;
  if (!secret) return res.status(404).json({ error: 'Not found' });
  if (req.header('x-bootstrap-secret') !== secret) return res.status(403).json({ error: 'Forbidden' });
  const countRows = await getPrisma().$queryRaw<Array<{ count: bigint }>>`SELECT COUNT(*)::bigint AS count FROM users`;
  if (Number(countRows[0]?.count || 0) > 0) return res.status(409).json({ error: 'Users already exist' });
  const email = String(process.env.ADMIN_EMAIL || 'admin@tatamotors.local').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return res.status(500).json({ error: 'ADMIN_PASSWORD is required' });
  const id = crypto.randomUUID();
  const passwordHash = hashPassword(password);
  await getPrisma().$executeRaw`
    INSERT INTO users (id, email, password_hash, full_name, role, active, created_at, updated_at)
    VALUES (${id}, ${email}, ${passwordHash}, ${'Administrator'}, ${'ADMIN'}, ${true}, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
  `;
  res.status(201).json({ user: { id, email, full_name: 'Administrator', role: 'ADMIN' } });
});

router.get('/users', requireAuth, requireRole('ADMIN'), async (_req, res) => {
  const users = await getPrisma().$queryRaw<Array<{ id: string; email: string; full_name: string; role: string; active: boolean; created_at: Date }>>`
    SELECT id, email, full_name, role, active, created_at FROM users ORDER BY created_at DESC
  `;
  res.json({ users });
});

router.post('/users', requireAuth, requireRole('ADMIN'), async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const full_name = String(req.body.full_name || '').trim();
  const role = String(req.body.role || '').toUpperCase();
  if (!email || password.length < 8 || !full_name || !['ADMIN', 'HR', 'FACULTY', 'GUIDE'].includes(role)) {
    return res.status(400).json({ error: 'Valid name, email, password (8+ chars), and role are required' });
  }
  try {
    const id = crypto.randomUUID();
    const passwordHash = hashPassword(password);
    await getPrisma().$executeRaw`
      INSERT INTO users (id, email, password_hash, full_name, role, active, created_at, updated_at)
      VALUES (${id}, ${email}, ${passwordHash}, ${full_name}, ${role}, ${true}, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `;
    res.status(201).json({ user: { id, email, full_name, role, active: true } });
  } catch (error) {
    res.status(409).json({ error: 'Email already exists' });
  }
});

export default router;
