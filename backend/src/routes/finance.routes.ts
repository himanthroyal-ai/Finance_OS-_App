import { Router, Response } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma';
import { authenticate, AuthRequest } from '../middleware/auth.middleware';

const router = Router();
router.use(authenticate);

// ─── INCOME ───────────────────────────────────────────────────────────────────
router.get('/income', async (req: AuthRequest, res: Response) => {
    const income = await prisma.income.findMany({ where: { userId: req.user!.id } });
    res.json(income);
});

router.post('/income', async (req: AuthRequest, res: Response) => {
    try {
        const { source, amount, frequency } = z.object({ source: z.string(), amount: z.number(), frequency: z.string() }).parse(req.body);
        const income = await prisma.income.create({ data: { userId: req.user!.id, source, amount, frequency } });
        res.status(201).json(income);
    } catch (e: any) { res.status(400).json({ error: e.message }); }
});

router.delete('/income/:id', async (req: AuthRequest, res: Response) => {
    await prisma.income.deleteMany({ where: { id: String(req.params.id), userId: req.user!.id } });
    res.json({ message: 'Deleted' });
});

// ─── EXPENSES ─────────────────────────────────────────────────────────────────
router.get('/expenses', async (req: AuthRequest, res: Response) => {
    const expenses = await prisma.expense.findMany({ where: { userId: req.user!.id }, orderBy: { month: 'desc' } });
    res.json(expenses);
});

router.post('/expenses', async (req: AuthRequest, res: Response) => {
    try {
        const { category, amount, note } = z.object({ category: z.string(), amount: z.number(), note: z.string().optional() }).parse(req.body);
        const expense = await prisma.expense.create({ data: { userId: req.user!.id, category, amount, note } });
        res.status(201).json(expense);
    } catch (e: any) { res.status(400).json({ error: e.message }); }
});

router.delete('/expenses/:id', async (req: AuthRequest, res: Response) => {
    await prisma.expense.deleteMany({ where: { id: String(req.params.id), userId: req.user!.id } });
    res.json({ message: 'Deleted' });
});

// ─── LOANS ────────────────────────────────────────────────────────────────────
router.get('/loans', async (req: AuthRequest, res: Response) => {
    res.json(await prisma.loan.findMany({ where: { userId: req.user!.id } }));
});

router.post('/loans', async (req: AuthRequest, res: Response) => {
    try {
        const b = z.object({ name: z.string(), principal: z.number(), interestRate: z.number(), tenureMonths: z.number(), repaymentStrategy: z.string().optional() }).parse(req.body);
        const monthlyRate = b.interestRate / 100 / 12;
        const monthlyEmi = (b.principal * monthlyRate * Math.pow(1 + monthlyRate, b.tenureMonths)) / (Math.pow(1 + monthlyRate, b.tenureMonths) - 1);
        const loan = await prisma.loan.create({ data: { userId: req.user!.id, ...b, monthlyEmi: parseFloat(monthlyEmi.toFixed(2)) } });
        res.status(201).json(loan);
    } catch (e: any) { res.status(400).json({ error: e.message }); }
});

// ─── GOALS ────────────────────────────────────────────────────────────────────
router.get('/goals', async (req: AuthRequest, res: Response) => {
    res.json(await prisma.goal.findMany({ where: { userId: req.user!.id } }));
});

router.post('/goals', async (req: AuthRequest, res: Response) => {
    try {
        const b = z.object({ name: z.string(), targetAmount: z.number(), savedAmount: z.number().optional(), targetDate: z.string(), category: z.string().optional() }).parse(req.body);
        const goal = await prisma.goal.create({ data: { userId: req.user!.id, ...b, targetDate: new Date(b.targetDate) } });
        res.status(201).json(goal);
    } catch (e: any) { res.status(400).json({ error: e.message }); }
});

router.patch('/goals/:id', async (req: AuthRequest, res: Response) => {
    const { savedAmount } = req.body;
    await prisma.goal.updateMany({ where: { id: String(req.params.id), userId: req.user!.id }, data: { savedAmount } });
    res.json({ message: 'Goal updated' });
});

// ─── INVESTMENTS ──────────────────────────────────────────────────────────────
router.get('/investments', async (req: AuthRequest, res: Response) => {
    res.json(await prisma.investment.findMany({ where: { userId: req.user!.id } }));
});

router.post('/investments', async (req: AuthRequest, res: Response) => {
    try {
        const b = z.object({ type: z.string(), name: z.string(), amount: z.number(), returnRate: z.number().optional() }).parse(req.body);
        const inv = await prisma.investment.create({ data: { userId: req.user!.id, ...b } });
        res.status(201).json(inv);
    } catch (e: any) { res.status(400).json({ error: e.message }); }
});

// ─── ONBOARDING ───────────────────────────────────────────────────────────────
router.post('/onboarding', async (req: AuthRequest, res: Response) => {
    try {
        const { riskProfile, income, expenses, loans, goals, investments } = req.body;
        const userId = req.user!.id;

        // Save all data in parallel
        await Promise.all([
            prisma.user.update({ where: { id: userId }, data: { riskProfile, onboardingDone: true } }),
            income?.length && prisma.income.createMany({ data: income.map((i: any) => ({ ...i, userId })) }),
            expenses?.length && prisma.expense.createMany({ data: expenses.map((e: any) => ({ ...e, userId })) }),
            loans?.length && prisma.loan.createMany({ data: loans.map((l: any) => ({ ...l, userId, monthlyEmi: calcEmi(l.principal, l.interestRate, l.tenureMonths) })) }),
            goals?.length && prisma.goal.createMany({ data: goals.map((g: any) => ({ ...g, userId, targetDate: new Date(g.targetDate) })) }),
            investments?.length && prisma.investment.createMany({ data: investments.map((i: any) => ({ ...i, userId })) }),
        ]);

        // Calculate financial score
        const score = await calculateFinancialScore(userId);
        await prisma.user.update({ where: { id: userId }, data: { financialScore: score } });

        res.json({ message: 'Onboarding complete', financialScore: score });
    } catch (e: any) { res.status(400).json({ error: e.message }); }
});

// ─── DASHBOARD SUMMARY ────────────────────────────────────────────────────────
router.get('/summary', async (req: AuthRequest, res: Response) => {
    const userId = req.user!.id;
    const [user, income, expenses, loans, goals, investments] = await Promise.all([
        prisma.user.findUnique({ where: { id: userId }, select: { financialScore: true, riskProfile: true } }),
        prisma.income.findMany({ where: { userId } }),
        prisma.expense.findMany({ where: { userId } }),
        prisma.loan.findMany({ where: { userId } }),
        prisma.goal.findMany({ where: { userId } }),
        prisma.investment.findMany({ where: { userId } }),
    ]);

    const monthlyIncome = income.reduce((s, i) => s + (i.frequency === 'ANNUAL' ? i.amount / 12 : i.amount), 0);
    const monthlyExpenses = expenses.reduce((s, e) => s + e.amount, 0);
    const monthlyEmiTotal = loans.reduce((s, l) => s + l.monthlyEmi, 0);
    const totalInvestments = investments.reduce((s, i) => s + i.amount, 0);
    const totalDebt = loans.reduce((s, l) => s + (l.principal - (l.paidMonths * l.monthlyEmi)), 0);
    const totalGoalsSaved = goals.reduce((s, g) => s + g.savedAmount, 0);
    const netWorth = totalInvestments + totalGoalsSaved - Math.max(0, totalDebt);

    res.json({
        monthlyIncome,
        monthlyExpenses,
        monthlyEmiTotal,
        monthlySurplus: monthlyIncome - monthlyExpenses - monthlyEmiTotal,
        totalInvestments,
        totalDebt: Math.max(0, totalDebt),
        netWorth,
        financialScore: user?.financialScore || 0,
        riskProfile: user?.riskProfile,
        goals: goals.map(g => ({ ...g, progress: (g.savedAmount / g.targetAmount) * 100 })),
        expensesByCategory: expenses.reduce((acc: any, e) => { acc[e.category] = (acc[e.category] || 0) + e.amount; return acc; }, {}),
        investmentsByType: investments.reduce((acc: any, i) => { acc[i.type] = (acc[i.type] || 0) + i.amount; return acc; }, {}),
    });
});

function calcEmi(principal: number, rate: number, tenure: number) {
    const r = rate / 100 / 12;
    return parseFloat(((principal * r * Math.pow(1 + r, tenure)) / (Math.pow(1 + r, tenure) - 1)).toFixed(2));
}

async function calculateFinancialScore(userId: string): Promise<number> {
    const [income, expenses, loans, investments, goals] = await Promise.all([
        prisma.income.findMany({ where: { userId } }),
        prisma.expense.findMany({ where: { userId } }),
        prisma.loan.findMany({ where: { userId } }),
        prisma.investment.findMany({ where: { userId } }),
        prisma.goal.findMany({ where: { userId } }),
    ]);

    const monthlyIncome = income.reduce((s, i) => s + (i.frequency === 'ANNUAL' ? i.amount / 12 : i.amount), 0);
    const monthlyExpenses = expenses.reduce((s, e) => s + e.amount, 0);
    const monthlyEmi = loans.reduce((s, l) => s + l.monthlyEmi, 0);
    const totalInvestments = investments.reduce((s, i) => s + i.amount, 0);

    let score = 500;
    if (monthlyIncome > 0) {
        const savingsRate = (monthlyIncome - monthlyExpenses - monthlyEmi) / monthlyIncome;
        score += savingsRate > 0.3 ? 150 : savingsRate > 0.2 ? 100 : savingsRate > 0.1 ? 50 : 0;
        const debtToIncomeRatio = monthlyEmi / monthlyIncome;
        score += debtToIncomeRatio < 0.2 ? 100 : debtToIncomeRatio < 0.4 ? 50 : -50;
        const investmentRate = totalInvestments / (monthlyIncome * 12);
        score += investmentRate > 2 ? 150 : investmentRate > 1 ? 100 : investmentRate > 0.5 ? 50 : 0;
        score += goals.length > 0 ? 50 : 0;
        score += investments.length > 2 ? 50 : investments.length > 0 ? 25 : 0;
    }

    return Math.min(900, Math.max(300, score));
}

export default router;
