import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import prisma from '../lib/prisma';

export interface AuthRequest extends Request {
    user?: { id: string; email: string; role: string };
}

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const token = req.cookies?.token || req.headers.authorization?.split(' ')[1];
        if (!token) return res.status(401).json({ error: 'Unauthorized: No token provided' });

        const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { id: string; email: string; role: string };
        const user = await prisma.user.findUnique({ where: { id: decoded.id }, select: { id: true, email: true, role: true } });

        if (!user) return res.status(401).json({ error: 'Unauthorized: User not found' });
        req.user = user;
        next();
    } catch (err) {
        return res.status(401).json({ error: 'Unauthorized: Invalid token' });
    }
};

export const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
    if (req.user?.role !== 'ADMIN') return res.status(403).json({ error: 'Forbidden: Admin access required' });
    next();
};

export const requirePremium = async (req: AuthRequest, res: Response, next: NextFunction) => {
    const sub = await prisma.subscription.findUnique({ where: { userId: req.user!.id } });
    if (!sub || sub.plan === 'FREE') {
        return res.status(403).json({ error: 'Premium subscription required', upgradeRequired: true });
    }
    next();
};
