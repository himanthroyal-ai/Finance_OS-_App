import { Router, Response } from 'express';
import prisma from '../lib/prisma';
import { authenticate, AuthRequest, requireAdmin } from '../middleware/auth.middleware';

const router = Router();
router.use(authenticate, requireAdmin);

// GET /api/admin/users
router.get('/users', async (req: AuthRequest, res: Response) => {
    const users = await prisma.user.findMany({
        select: { id: true, name: true, email: true, role: true, financialScore: true, riskProfile: true, onboardingDone: true, createdAt: true, subscription: true },
        orderBy: { createdAt: 'desc' },
        take: 100,
    });
    res.json(users);
});

// GET /api/admin/stats
router.get('/stats', async (req: AuthRequest, res: Response) => {
    const [totalUsers, premiumUsers, totalRevenue] = await Promise.all([
        prisma.user.count(),
        prisma.subscription.count({ where: { plan: { not: 'FREE' } } }),
        prisma.subscription.findMany({ where: { plan: { not: 'FREE' } }, select: { plan: true } }),
    ]);

    const revenue = totalRevenue.reduce((sum, s) => sum + (s.plan === 'YEARLY' ? 4499 : 499), 0);

    const userGrowth = await prisma.user.groupBy({
        by: ['createdAt'],
        _count: { id: true },
        orderBy: { createdAt: 'asc' },
        take: 30,
    });

    res.json({
        totalUsers,
        premiumUsers,
        freeUsers: totalUsers - premiumUsers,
        estimatedMonthlyRevenue: revenue,
        conversionRate: totalUsers > 0 ? ((premiumUsers / totalUsers) * 100).toFixed(1) + '%' : '0%',
        recentSignups: userGrowth.slice(-7).map(u => ({ date: u.createdAt, count: u._count.id })),
    });
});

export default router;
