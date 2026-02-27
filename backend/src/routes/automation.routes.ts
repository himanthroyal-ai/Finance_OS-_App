import { Router, Response } from 'express';
import prisma from '../lib/prisma';
import { authenticate, AuthRequest } from '../middleware/auth.middleware';

const router = Router();
router.use(authenticate);

// GET /api/automation/allocate
router.get('/allocate', async (req: AuthRequest, res: Response) => {
    const userId = req.user!.id;
    const [user, income, loans] = await Promise.all([
        prisma.user.findUnique({ where: { id: userId } }),
        prisma.income.findMany({ where: { userId } }),
        prisma.loan.findMany({ where: { userId } }),
    ]);

    const monthlyIncome = income.reduce((s, i) => s + (i.frequency === 'ANNUAL' ? i.amount / 12 : i.amount), 0);
    const totalEmi = loans.reduce((s, l) => s + l.monthlyEmi, 0);
    const availableAfterEmi = monthlyIncome - totalEmi;

    const riskMultipliers: Record<string, { invest: number; emergency: number; insurance: number }> = {
        CONSERVATIVE: { invest: 0.15, emergency: 0.15, insurance: 0.07 },
        MODERATE: { invest: 0.20, emergency: 0.10, insurance: 0.05 },
        AGGRESSIVE: { invest: 0.30, emergency: 0.05, insurance: 0.03 },
    };
    const m = riskMultipliers[user?.riskProfile || 'MODERATE'];

    const allocations = {
        investments: parseFloat((availableAfterEmi * m.invest).toFixed(2)),
        emergencyFund: parseFloat((availableAfterEmi * m.emergency).toFixed(2)),
        insurance: parseFloat((availableAfterEmi * m.insurance).toFixed(2)),
        debtRepayment: parseFloat(totalEmi.toFixed(2)),
        lifestyle: parseFloat((availableAfterEmi * (1 - m.invest - m.emergency - m.insurance)).toFixed(2)),
    };

    res.json({
        monthlyIncome: parseFloat(monthlyIncome.toFixed(2)),
        riskProfile: user?.riskProfile,
        allocations,
        percentages: {
            investments: (m.invest * 100).toFixed(0) + '%',
            emergencyFund: (m.emergency * 100).toFixed(0) + '%',
            insurance: (m.insurance * 100).toFixed(0) + '%',
            debtRepayment: monthlyIncome > 0 ? ((totalEmi / monthlyIncome) * 100).toFixed(0) + '%' : '0%',
        },
    });
});

// POST /api/automation/simulate
router.post('/simulate', async (req: AuthRequest, res: Response) => {
    const { monthlyIncome, riskProfile, extraPayment } = req.body;
    if (!monthlyIncome) return res.status(400).json({ error: 'monthlyIncome required' });

    const riskMultipliers: Record<string, any> = {
        CONSERVATIVE: { invest: 0.15, emergency: 0.15, insurance: 0.07 },
        MODERATE: { invest: 0.20, emergency: 0.10, insurance: 0.05 },
        AGGRESSIVE: { invest: 0.30, emergency: 0.05, insurance: 0.03 },
    };
    const m = riskMultipliers[riskProfile || 'MODERATE'];
    const total = monthlyIncome + (extraPayment || 0);

    res.json({
        simulatedIncome: total,
        riskProfile: riskProfile || 'MODERATE',
        allocations: {
            investments: parseFloat((total * m.invest).toFixed(2)),
            emergencyFund: parseFloat((total * m.emergency).toFixed(2)),
            insurance: parseFloat((total * m.insurance).toFixed(2)),
            lifestyle: parseFloat((total * (1 - m.invest - m.emergency - m.insurance)).toFixed(2)),
        },
    });
});

// GET /api/automation/sip-calculator
router.get('/sip-calculator', (req: AuthRequest, res: Response) => {
    const { monthlyAmount, rate, years } = req.query as Record<string, string>;
    if (!monthlyAmount || !rate || !years) return res.status(400).json({ error: 'monthlyAmount, rate, years required' });

    const P = parseFloat(monthlyAmount);
    const r = parseFloat(rate) / 100 / 12;
    const n = parseInt(years) * 12;
    const futureValue = P * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
    const totalInvested = P * n;

    res.json({
        monthlyAmount: P, ratePerYear: parseFloat(rate), years: parseInt(years),
        futureValue: parseFloat(futureValue.toFixed(2)),
        totalInvested: parseFloat(totalInvested.toFixed(2)),
        totalReturns: parseFloat((futureValue - totalInvested).toFixed(2)),
        wealthGainPercent: parseFloat(((futureValue - totalInvested) / totalInvested * 100).toFixed(2)),
    });
});

// GET /api/automation/emi-schedule/:loanId
router.get('/emi-schedule/:loanId', async (req: AuthRequest, res: Response) => {
    const loan = await prisma.loan.findFirst({ where: { id: String(req.params.loanId), userId: req.user!.id } });
    if (!loan) return res.status(404).json({ error: 'Loan not found' });

    const monthlyRate = loan.interestRate / 100 / 12;
    let balance = loan.principal;
    const schedule = [];

    for (let month = 1; month <= loan.tenureMonths; month++) {
        const interest = balance * monthlyRate;
        const principal = loan.monthlyEmi - interest;
        balance -= principal;
        schedule.push({
            month, emi: loan.monthlyEmi,
            principal: parseFloat(principal.toFixed(2)),
            interest: parseFloat(interest.toFixed(2)),
            balance: parseFloat(Math.max(0, balance).toFixed(2)),
        });
    }
    res.json({ loan, schedule });
});

// GET /api/automation/snowball-vs-avalanche
router.get('/snowball-vs-avalanche', async (req: AuthRequest, res: Response) => {
    const loans = await prisma.loan.findMany({ where: { userId: req.user!.id } });
    if (!loans.length) return res.json({ message: 'No loans found' });

    const extra = parseFloat(req.query.extraPayment as string) || 0;

    function simulate(loanOrder: typeof loans, name: string) {
        let months = 0, totalInterest = 0;
        const balances = loanOrder.map(l => ({ ...l, balance: l.principal }));
        while (balances.some(b => b.balance > 0) && months < 1200) {
            months++;
            let extraBudget = extra;
            for (const b of balances) {
                if (b.balance <= 0) continue;
                const interest = b.balance * (b.interestRate / 100 / 12);
                const prinPay = Math.min(b.balance, b.monthlyEmi - interest + extraBudget);
                totalInterest += interest;
                b.balance -= prinPay;
                if (b.balance <= 0) { b.balance = 0; extraBudget = Math.abs(b.balance); }
                else extraBudget = 0;
            }
        }
        return { strategy: name, totalMonths: months, totalInterestPaid: parseFloat(totalInterest.toFixed(2)) };
    }

    const snowball = [...loans].sort((a, b) => a.principal - b.principal);
    const avalanche = [...loans].sort((a, b) => b.interestRate - a.interestRate);
    res.json({ snowball: simulate(snowball, 'Snowball'), avalanche: simulate(avalanche, 'Avalanche') });
});

// GET /api/automation/salary-plan
router.get('/salary-plan', async (req: AuthRequest, res: Response) => {
    const userId = req.user!.id;
    const salaryAmount = parseFloat(req.query.salaryAmount as string) || 0;
    const [loans, expenses] = await Promise.all([
        prisma.loan.findMany({ where: { userId } }),
        prisma.expense.findMany({ where: { userId } }),
    ]);
    const emiTotal = loans.reduce((s, l) => s + l.monthlyEmi, 0);
    const expenseTotal = expenses.reduce((s, e) => s + e.amount, 0);
    const fixed = emiTotal + expenseTotal;
    const remaining = Math.max(0, salaryAmount - fixed);
    res.json({ salary: salaryAmount, allocations: { fixed: parseFloat(fixed.toFixed(2)), sip: parseFloat((remaining * 0.40).toFixed(2)), emergency: parseFloat((remaining * 0.20).toFixed(2)), goals: parseFloat((remaining * 0.25).toFixed(2)), buffer: parseFloat((remaining * 0.15).toFixed(2)) } });
});

// POST /api/automation/analyze-subscriptions
router.post('/analyze-subscriptions', async (req: AuthRequest, res: Response) => {
    res.json({ message: 'Upload bank statement CSV for real subscription analysis.', detectedLeaks: [], totalAnnualSavings: 0 });
});

export default router;
