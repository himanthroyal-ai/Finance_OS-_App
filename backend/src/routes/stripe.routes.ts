import { Router, Request, Response } from 'express';
import Stripe from 'stripe';
import prisma from '../lib/prisma';
import { authenticate, AuthRequest } from '../middleware/auth.middleware';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder', {
    apiVersion: '2026-01-28.clover' as any,
});
const router = Router();

// Helper to get period end date — handles both old and new Stripe SDK shapes
function getPeriodEnd(sub: any): Date {
    // Stripe >=v17 uses billing_cycle_anchor + phases; older uses current_period_end
    const ts = sub.current_period_end ?? sub.billing_cycle_anchor ?? null;
    return ts ? new Date(ts * 1000) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
}

// POST /api/stripe/webhook (raw body - set in app.ts)
router.post('/webhook', async (req: Request, res: Response) => {
    const sig = req.headers['stripe-signature']!;
    let event: Stripe.Event;
    try {
        event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
    } catch (err: any) {
        return res.status(400).json({ error: `Webhook Error: ${err.message}` });
    }

    switch (event.type) {
        case 'checkout.session.completed': {
            const session = event.data.object as Stripe.Checkout.Session;
            const userId = session.metadata?.userId;
            if (userId && session.subscription) {
                const sub = await stripe.subscriptions.retrieve(session.subscription as string) as any;
                await prisma.subscription.upsert({
                    where: { userId },
                    update: {
                        stripeCustomerId: session.customer as string,
                        stripeSubscriptionId: sub.id,
                        plan: session.metadata?.plan === 'yearly' ? 'YEARLY' : 'MONTHLY',
                        status: sub.status,
                        currentPeriodEnd: getPeriodEnd(sub),
                    },
                    create: {
                        userId,
                        stripeCustomerId: session.customer as string,
                        stripeSubscriptionId: sub.id,
                        plan: session.metadata?.plan === 'yearly' ? 'YEARLY' : 'MONTHLY',
                        status: sub.status,
                        currentPeriodEnd: getPeriodEnd(sub),
                    },
                });
            }
            break;
        }
        case 'customer.subscription.updated':
        case 'customer.subscription.deleted': {
            const sub = event.data.object as any;
            const existing = await prisma.subscription.findFirst({ where: { stripeSubscriptionId: sub.id } });
            if (existing) {
                await prisma.subscription.update({
                    where: { id: existing.id },
                    data: {
                        status: sub.status,
                        plan: sub.status === 'canceled' ? 'FREE' : existing.plan,
                        currentPeriodEnd: getPeriodEnd(sub),
                    },
                });
            }
            break;
        }
    }
    res.json({ received: true });
});

// POST /api/stripe/create-checkout (protected)
router.post('/create-checkout', authenticate, async (req: AuthRequest, res: Response) => {
    try {
        const { plan } = req.body; // 'monthly' | 'yearly'
        const priceId = plan === 'yearly' ? process.env.STRIPE_YEARLY_PRICE_ID : process.env.STRIPE_MONTHLY_PRICE_ID;

        if (!priceId || priceId?.includes('price_') === false) {
            // Demo mode response
            return res.json({
                url: null,
                demo: true,
                message: 'Stripe not configured. In production, this would redirect to Stripe Checkout.',
                plan,
                prices: { monthly: '₹499/month', yearly: '₹4,499/year (save 25%)' },
            });
        }

        const session = await stripe.checkout.sessions.create({
            mode: 'subscription',
            payment_method_types: ['card'],
            line_items: [{ price: priceId, quantity: 1 }],
            metadata: { userId: req.user!.id, plan },
            success_url: `${process.env.FRONTEND_URL}/billing?success=true&session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${process.env.FRONTEND_URL}/billing?canceled=true`,
            customer_email: req.user!.email,
        });
        res.json({ url: session.url });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/stripe/subscription (protected)
router.get('/subscription', authenticate, async (req: AuthRequest, res: Response) => {
    const sub = await prisma.subscription.findUnique({ where: { userId: req.user!.id } });
    res.json(sub || { plan: 'FREE', status: 'active' });
});

// POST /api/stripe/cancel (protected)
router.post('/cancel', authenticate, async (req: AuthRequest, res: Response) => {
    const sub = await prisma.subscription.findUnique({ where: { userId: req.user!.id } });
    if (!sub?.stripeSubscriptionId) return res.status(400).json({ error: 'No active subscription' });

    await stripe.subscriptions.update(sub.stripeSubscriptionId, { cancel_at_period_end: true });
    await prisma.subscription.update({ where: { userId: req.user!.id }, data: { status: 'canceling' } });
    res.json({ message: 'Subscription will cancel at period end' });
});

export default router;
