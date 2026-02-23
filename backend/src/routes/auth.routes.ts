import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import prisma from '../lib/prisma';

const router = Router();

const registerSchema = z.object({
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(8),
});

const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1),
});

function generateToken(user: { id: string; email: string; role: string }) {
    return jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET!,
        { expiresIn: '7d' }
    );
}

function setTokenCookie(res: Response, token: string) {
    res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000,
    });
}

// POST /api/auth/register
router.post('/register', async (req: Request, res: Response) => {
    try {
        const body = registerSchema.parse(req.body);
        const existing = await prisma.user.findUnique({ where: { email: body.email } });
        if (existing) return res.status(409).json({ error: 'Email already registered' });

        const passwordHash = await bcrypt.hash(body.password, 12);
        const user = await prisma.user.create({
            data: { name: body.name, email: body.email, passwordHash },
        });

        await prisma.subscription.create({ data: { userId: user.id } });

        const token = generateToken(user);
        setTokenCookie(res, token);
        res.status(201).json({ message: 'Account created', user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    } catch (err: any) {
        if (err.name === 'ZodError') return res.status(400).json({ error: 'Validation failed', issues: err.errors });
        res.status(500).json({ error: err.message });
    }
});

// POST /api/auth/login
router.post('/login', async (req: Request, res: Response) => {
    try {
        const body = loginSchema.parse(req.body);
        const user = await prisma.user.findUnique({ where: { email: body.email } });
        if (!user || !user.passwordHash) return res.status(401).json({ error: 'Invalid credentials' });

        const match = await bcrypt.compare(body.password, user.passwordHash);
        if (!match) return res.status(401).json({ error: 'Invalid credentials' });

        const token = generateToken(user);
        setTokenCookie(res, token);
        res.json({ message: 'Login successful', user: { id: user.id, name: user.name, email: user.email, role: user.role, onboardingDone: user.onboardingDone } });
    } catch (err: any) {
        if (err.name === 'ZodError') return res.status(400).json({ error: 'Validation failed', issues: err.errors });
        res.status(500).json({ error: err.message });
    }
});

// POST /api/auth/logout
router.post('/logout', (req: Request, res: Response) => {
    res.clearCookie('token');
    res.json({ message: 'Logged out successfully' });
});

// GET /api/auth/google
router.get('/google', (req: Request, res: Response) => {
    const params = new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID!,
        redirect_uri: process.env.GOOGLE_CALLBACK_URL!,
        response_type: 'code',
        scope: 'openid email profile',
        access_type: 'offline',
        prompt: 'select_account',
    });
    res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
});

// GET /api/auth/google/callback
router.get('/google/callback', async (req: Request, res: Response) => {
    try {
        const { code } = req.query;
        if (!code) return res.redirect(`${process.env.FRONTEND_URL}/auth/error`);

        // Exchange code for tokens
        const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
                code: code as string,
                client_id: process.env.GOOGLE_CLIENT_ID!,
                client_secret: process.env.GOOGLE_CLIENT_SECRET!,
                redirect_uri: process.env.GOOGLE_CALLBACK_URL!,
                grant_type: 'authorization_code',
            }),
        });
        const tokenData = await tokenRes.json() as any;
        if (!tokenData.access_token) return res.redirect(`${process.env.FRONTEND_URL}/auth/error`);

        // Get user info
        const userRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
            headers: { Authorization: `Bearer ${tokenData.access_token}` },
        });
        const googleUser = await userRes.json() as any;

        let user = await prisma.user.findFirst({ where: { OR: [{ googleId: googleUser.id }, { email: googleUser.email }] } });
        if (!user) {
            user = await prisma.user.create({
                data: { email: googleUser.email, name: googleUser.name, googleId: googleUser.id, avatar: googleUser.picture },
            });
            await prisma.subscription.create({ data: { userId: user.id } });
        } else if (!user.googleId) {
            user = await prisma.user.update({ where: { id: user.id }, data: { googleId: googleUser.id, avatar: googleUser.picture } });
        }

        const jwtToken = generateToken(user);
        setTokenCookie(res, jwtToken);
        res.redirect(`${process.env.FRONTEND_URL}/dashboard`);
    } catch (err: any) {
        console.error('OAuth error:', err);
        res.redirect(`${process.env.FRONTEND_URL}/auth/error`);
    }
});

// GET /api/auth/me
import { authenticate, AuthRequest } from '../middleware/auth.middleware';
router.get('/me', authenticate, async (req: AuthRequest, res: Response) => {
    const user = await prisma.user.findUnique({
        where: { id: req.user!.id },
        select: { id: true, name: true, email: true, role: true, avatar: true, riskProfile: true, financialScore: true, onboardingDone: true, createdAt: true, subscription: true },
    });
    res.json(user);
});

export default router;
