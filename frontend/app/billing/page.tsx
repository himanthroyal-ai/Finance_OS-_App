'use client';
import { useEffect, useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { stripeApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Crown, Check, Zap, Bot, BarChart3, Shield } from 'lucide-react';
import toast from 'react-hot-toast';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

const PLANS = [
    {
        id: 'free', name: 'Free', price: '₹0', period: 'forever', popular: false,
        features: ['Financial dashboard', 'Basic tracking (income/expenses)', 'Goal setting', 'Loan calculator', 'Up to 3 investments'],
        locked: ['AI Financial Advisor', 'Automation Engine', 'Snowball vs Avalanche', 'Advanced projections'],
        btnLabel: 'Current Plan', btnClass: 'btn-secondary', disabled: true,
    },
    {
        id: 'monthly', name: 'Premium Monthly', price: '₹499', period: '/month', popular: true,
        features: ['Everything in Free', '✨ AI Financial Advisor', '⚡ Automation Engine', '📊 Advanced Analytics', 'SIP & EMI projections', 'Snowball vs Avalanche', 'Priority support'],
        locked: [],
        btnLabel: 'Upgrade Monthly', btnClass: 'btn-primary', disabled: false,
    },
    {
        id: 'yearly', name: 'Premium Yearly', price: '₹4,499', period: '/year', popular: false,
        features: ['Everything in Monthly', '💰 Save 25% (₹1,490)', 'Early access features', 'Export financial reports', 'Admin analytics access'],
        locked: [],
        btnLabel: 'Upgrade Yearly', btnClass: 'btn-primary', disabled: false,
    },
];

function BillingContent() {
    const { user, refetch } = useAuth();
    const searchParams = useSearchParams();
    const [subscription, setSubscription] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [upgrading, setUpgrading] = useState<string | null>(null);
    const [canceling, setCanceling] = useState(false);

    const currentPlan = subscription?.plan || 'FREE';
    const isPremiumSub = currentPlan !== 'FREE';

    useEffect(() => {
        stripeApi.subscription().then(r => { setSubscription(r.data); setLoading(false); }).catch(() => setLoading(false));

        if (searchParams.get('success') === 'true') {
            toast.success('🎉 Payment successful! Your Premium plan is now active.', { duration: 6000 });
            refetch();
        }
        if (searchParams.get('canceled') === 'true') {
            toast.error('Checkout canceled. No charges were made.');
        }
    }, []);

    const upgrade = async (plan: string) => {
        if (plan === 'free') return;
        setUpgrading(plan);
        try {
            const r = await stripeApi.createCheckout(plan as 'monthly' | 'yearly');
            if (r.data.url) {
                window.location.href = r.data.url;
            } else if (r.data.demo) {
                toast('🚧 Demo Mode: ' + r.data.message, { duration: 6000, icon: '⚙️' });
            }
        } catch { toast.error('Failed to create checkout'); }
        finally { setUpgrading(null); }
    };

    const cancel = async () => {
        if (!confirm('Cancel your subscription at end of billing period?')) return;
        setCanceling(true);
        try {
            await stripeApi.cancel();
            toast.success('Subscription will cancel at period end.');
            stripeApi.subscription().then(r => setSubscription(r.data));
        } catch { toast.error('Failed to cancel subscription'); }
        finally { setCanceling(false); }
    };

    return (
        <AppLayout>
            <div style={{ animation: 'fadeIn 0.4s ease-out', maxWidth: '900px' }}>
                <div style={{ marginBottom: '32px' }}>
                    <h1 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Crown size={24} color="#a78bfa" /> Billing & Plans
                    </h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Unlock the full power of Finance OS</p>
                </div>

                {/* Current Status */}
                {!loading && subscription && (
                    <div style={{
                        background: isPremiumSub ? 'rgba(139,92,246,0.08)' : 'var(--bg-card)',
                        border: `1px solid ${isPremiumSub ? 'rgba(139,92,246,0.3)' : 'var(--border)'}`,
                        borderRadius: '16px', padding: '20px 24px', marginBottom: '32px',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    }}>
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                                {isPremiumSub && <Crown size={16} color="#a78bfa" />}
                                <span style={{ fontWeight: '700', fontSize: '16px' }}>Current Plan: {currentPlan}</span>
                                <span className={`badge ${isPremiumSub ? 'badge-purple' : 'badge-blue'}`}>{subscription.status}</span>
                            </div>
                            {subscription.currentPeriodEnd && (
                                <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
                                    {subscription.status === 'canceling' ? 'Expires' : 'Renews'}: {new Date(subscription.currentPeriodEnd).toLocaleDateString('en-IN')}
                                </p>
                            )}
                        </div>
                        {isPremiumSub && subscription.status !== 'canceling' && (
                            <button className="btn-danger" onClick={cancel} disabled={canceling}>
                                {canceling ? 'Canceling...' : 'Cancel Plan'}
                            </button>
                        )}
                    </div>
                )}

                {/* Pricing Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '32px' }}>
                    {PLANS.map(plan => {
                        const isCurrentPlan = currentPlan === plan.id.toUpperCase() || (plan.id === 'free' && currentPlan === 'FREE');
                        return (
                            <div key={plan.id} style={{
                                background: plan.popular ? 'linear-gradient(135deg,rgba(102,126,234,0.1),rgba(118,75,162,0.1))' : 'var(--bg-card)',
                                border: `1px solid ${plan.popular ? 'rgba(139,92,246,0.4)' : isCurrentPlan ? 'rgba(16,185,129,0.3)' : 'var(--border)'}`,
                                borderRadius: '18px', padding: '28px', position: 'relative',
                                transform: plan.popular ? 'scale(1.02)' : 'none',
                                transition: 'transform 0.2s',
                            }}>
                                {plan.popular && (
                                    <div style={{ position: 'absolute', top: '-12px', left: '50%', transform: 'translateX(-50%)', background: 'linear-gradient(135deg,#667eea,#764ba2)', color: 'white', padding: '4px 16px', borderRadius: '20px', fontSize: '11px', fontWeight: '700', whiteSpace: 'nowrap' }}>
                                        MOST POPULAR
                                    </div>
                                )}
                                <div style={{ marginBottom: '16px' }}>
                                    <h3 style={{ fontWeight: '700', fontSize: '16px', marginBottom: '8px' }}>{plan.name}</h3>
                                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                                        <span style={{ fontSize: '30px', fontWeight: '900', color: plan.popular ? '#a78bfa' : 'var(--text-primary)' }}>{plan.price}</span>
                                        <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>{plan.period}</span>
                                    </div>
                                </div>

                                <div className="divider" />

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px', minHeight: '180px' }}>
                                    {plan.features.map(f => (
                                        <div key={f} style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                                            <Check size={14} color="#10b981" style={{ marginTop: '2px', flexShrink: 0 }} />
                                            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{f}</span>
                                        </div>
                                    ))}
                                    {plan.locked.map(f => (
                                        <div key={f} style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', opacity: 0.4 }}>
                                            <div style={{ width: '14px', height: '14px', flexShrink: 0, marginTop: '2px', textAlign: 'center', fontSize: '10px' }}>🔒</div>
                                            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{f}</span>
                                        </div>
                                    ))}
                                </div>

                                <button
                                    className={isCurrentPlan ? 'btn-secondary' : 'btn-primary'}
                                    style={{ width: '100%', justifyContent: 'center', padding: '13px', opacity: (plan.disabled || isCurrentPlan) ? 0.6 : 1 }}
                                    onClick={() => !isCurrentPlan && upgrade(plan.id)}
                                    disabled={plan.disabled || isCurrentPlan || !!upgrading}
                                >
                                    {upgrading === plan.id ? 'Redirecting...' : isCurrentPlan ? '✓ Current Plan' : plan.btnLabel}
                                </button>
                            </div>
                        );
                    })}
                </div>

                {/* Feature Comparison */}
                <div className="card" style={{ padding: '28px' }}>
                    <h3 style={{ fontWeight: '700', marginBottom: '20px', fontSize: '16px' }}>What you unlock with Premium</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
                        {[
                            { icon: <Bot size={18} />, color: '#667eea', title: 'AI Financial Advisor', desc: 'Get personalized advice powered by Gemini AI based on your actual financial data.' },
                            { icon: <Zap size={18} />, color: '#f59e0b', title: 'Automation Engine', desc: 'Auto-allocate your income by risk profile. Set and forget your financial rules.' },
                            { icon: <BarChart3 size={18} />, color: '#10b981', title: 'Advanced Analytics', desc: 'Snowball vs Avalanche comparison, projected wealth charts, tax optimization.' },
                            { icon: <Shield size={18} />, color: '#a78bfa', title: 'Priority Support', desc: 'Get fast support and early access to new features as they launch.' },
                        ].map(({ icon, color, title, desc }) => (
                            <div key={title} style={{ display: 'flex', gap: '12px', padding: '16px', background: 'var(--bg-secondary)', borderRadius: '12px' }}>
                                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: `${color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', color, flexShrink: 0 }}>{icon}</div>
                                <div>
                                    <div style={{ fontWeight: '600', fontSize: '14px', marginBottom: '4px' }}>{title}</div>
                                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: '1.5' }}>{desc}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

export default function BillingPage() {
    return (
        <Suspense fallback={<div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)' }}>Loading...</div>}>
            <BillingContent />
        </Suspense>
    );
}
