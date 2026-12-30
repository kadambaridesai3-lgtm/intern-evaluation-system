import { Router } from 'express';
import { getPrisma } from '../lib/prisma';
import { clearSessionCookie, getSessionToken, hashPassword, readSession, setSessionCookie, signSession, verifyPassword, requireAuth, requireRole, type AuthUser } from '../auth';

const router = Router();

router.post('/login', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });
    const user = await getPrisma().user.findUnique({ where: { email } });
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
  const existing = await getPrisma().user.count();
  if (existing > 0) return res.status(409).json({ error: 'Users already exist' });
  const email = String(process.env.ADMIN_EMAIL || 'admin@tatamotors.local').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return res.status(500).json({ error: 'ADMIN_PASSWORD is required' });
  const user = await getPrisma().user.create({ data: { email, password_hash: hashPassword(password), full_name: 'Administrator', role: 'ADMIN' } });
  res.status(201).json({ user: { id: user.id, email: user.email, full_name: user.full_name, role: user.role } });
});

router.get('/users', requireAuth, requireRole('ADMIN'), async (_req, res) => {
  const users = await getPrisma().user.findMany({ select: { id: true, email: true, full_name: true, role: true, active: true, created_at: true }, orderBy: { created_at: 'desc' } });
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
    const user = await getPrisma().user.create({ data: { email, password_hash: hashPassword(password), full_name, role } });
    res.status(201).json({ user: { id: user.id, email: user.email, full_name: user.full_name, role: user.role, active: user.active } });
  } catch (error) {
    res.status(409).json({ error: 'Email already exists' });
  }
});

export default router;
