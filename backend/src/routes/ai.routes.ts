import { Router, Response } from 'express';
import { authenticate, AuthRequest, requirePremium } from '../middleware/auth.middleware';

const router = Router();
router.use(authenticate, requirePremium);

// POST /api/ai/advisor
router.post('/advisor', async (req: AuthRequest, res: Response) => {
    try {
        const { message, context } = req.body;
        if (!message) return res.status(400).json({ error: 'Message is required' });

        const systemPrompt = `You are a friendly, expert Indian financial advisor helping users aged 22-35 manage their personal finances. 
You specialize in Indian financial products (SIP, PPF, ELSS, NPS, FDs, Mutual Funds), tax-saving under Section 80C, and smart budgeting.
Be concise, practical, educational, and use simple language. Always consider Indian financial context (INR, Indian tax laws, Indian market).

User's Financial Context:
- Monthly Income: ₹${context?.monthlyIncome || 'Not provided'}
- Monthly Expenses: ₹${context?.monthlyExpenses || 'Not provided'}
- Financial Score: ${context?.financialScore || 'Not calculated'}/900
- Risk Profile: ${context?.riskProfile || 'MODERATE'}
- Net Worth: ₹${context?.netWorth || 'Not calculated'}

Provide actionable, specific advice. Keep responses under 200 words unless detailed analysis is needed.`;

        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey || apiKey === 'your_gemini_api_key') {
            // Demo mode - return smart template response
            return res.json({
                response: generateDemoResponse(message, context),
                isDemo: true,
            });
        }

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\nUser question: ${message}` }] }],
                generationConfig: { temperature: 0.7, maxOutputTokens: 512 },
                safetySettings: [
                    { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
                    { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
                ],
            }),
        });

        const data = await response.json() as any;
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) return res.status(500).json({ error: 'AI service unavailable' });

        res.json({ response: text });
    } catch (err: any) {
        res.status(500).json({ error: 'AI advisor error: ' + err.message });
    }
});

function generateDemoResponse(message: string, context: any): string {
    const msg = message.toLowerCase();
    const income = context?.monthlyIncome || 50000;
    const score = context?.financialScore || 600;

    if (msg.includes('invest') || msg.includes('sip') || msg.includes('mutual fund')) {
        return `**Investment Advice 📈**\n\nWith your income of ₹${income}/month, I recommend:\n\n1. **SIP in Equity Funds**: Start with ₹${Math.round(income * 0.15).toLocaleString('en-IN')}/month in large-cap index funds\n2. **PPF**: ₹${Math.round(income * 0.05).toLocaleString('en-IN')}/month for tax saving under 80C\n3. **Emergency Fund**: Build 6 months = ₹${(income * 6).toLocaleString('en-IN')} before aggressive investing\n\nWith consistent SIPs, ₹5,000/month at 12% CAGR grows to **₹35 lakhs in 15 years!** 🚀`;
    }
    if (msg.includes('score') || msg.includes('financial health')) {
        return `**Your Financial Score: ${score}/900** ${score > 700 ? '🟢 Excellent!' : score > 500 ? '🟡 Good' : '🔴 Needs Work'}\n\n${score > 700 ? 'Great financial habits! Focus on increasing investment allocation to 25%.' : score > 500 ? 'Good foundation. Reduce debt and increase savings rate to 25%+.' : 'Start with building an emergency fund of 3 months expenses, then focus on debt reduction.'}\n\nKey improvements:\n• Increase savings rate to 30%+\n• Diversify across equity, debt, and gold\n• Set up automatic SIPs`;
    }
    if (msg.includes('budget') || msg.includes('expense') || msg.includes('spending')) {
        return `**Smart Budgeting with 50-30-20 Rule 💰**\n\nFor ₹${income}/month:\n• **50% Needs** (₹${Math.round(income * 0.5).toLocaleString('en-IN')}): Rent, groceries, utilities\n• **30% Wants** (₹${Math.round(income * 0.3).toLocaleString('en-IN')}): Entertainment, dining, shopping\n• **20% Savings** (₹${Math.round(income * 0.2).toLocaleString('en-IN')}): Investments, emergency fund\n\n💡 Tip: Track every expense for 30 days to identify where money leaks.`;
    }
    return `**Financial Advisor 🤖**\n\nBased on your profile (Income: ₹${income}/month, Score: ${score}/900):\n\nTop 3 actions for financial wellness:\n1. **Save first**: Auto-transfer 20% to savings on salary day\n2. **Invest regularly**: Start SIP of ₹2,000-5,000/month\n3. **Clear high-interest debt**: Focus extra payments on loans > 10% interest\n\nRemember: Consistency beats timing. Small, regular steps build lasting wealth! 💪`;
}

export default router;
