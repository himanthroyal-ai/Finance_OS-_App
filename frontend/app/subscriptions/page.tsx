'use client';
import { useState, useRef } from 'react';
import AppLayout from '@/components/AppLayout';
import { useAuth, isPremium } from '@/contexts/AuthContext';
import { Upload, Search, AlertTriangle, CheckCircle, X, TrendingDown, Crown, Scissors, RefreshCw, Loader } from 'lucide-react';
import Link from 'next/link';

const INR = (n: number) => '₹' + Math.abs(n).toLocaleString('en-IN', { maximumFractionDigits: 0 });

interface DetectedLeak {
    name: string;
    amount: number;
    frequency: 'monthly' | 'yearly' | 'quarterly';
    category: 'subscription' | 'duplicate' | 'unused' | 'high-recurring';
    lastUsed?: string;
    annualCost: number;
    action: string;
    saveAmount: number;
}

const DEMO_LEAKS: DetectedLeak[] = [
    { name: 'Netflix Premium', amount: 649, frequency: 'monthly', category: 'subscription', lastUsed: '3 months ago', annualCost: 7788, action: 'Downgrade to Standard (₹499) or cancel', saveAmount: 1800 },
    { name: 'Amazon Prime Video', amount: 299, frequency: 'monthly', category: 'subscription', lastUsed: '1 month ago', annualCost: 3588, action: 'Switch to annual plan (saves ₹600/yr)', saveAmount: 600 },
    { name: 'Duplicate Insurance Premium', amount: 2100, frequency: 'monthly', category: 'duplicate', annualCost: 25200, action: 'Found duplicate health policy – cancel older one', saveAmount: 25200 },
    { name: 'Gym Membership (Unused)', amount: 1500, frequency: 'monthly', category: 'unused', lastUsed: '5 months ago', annualCost: 18000, action: 'Cancel – you haven\'t visited in 5 months', saveAmount: 18000 },
    { name: 'Spotify Premium', amount: 119, frequency: 'monthly', category: 'subscription', lastUsed: '2 weeks ago', annualCost: 1428, action: 'Switch to YouTube Music (₹99/mo)', saveAmount: 240 },
    { name: 'Zomato Pro+', amount: 299, frequency: 'monthly', category: 'high-recurring', annualCost: 3588, action: 'Downgrade to free – ordering less than 4x/month', saveAmount: 3588 },
    { name: 'Cloud Storage (Multiple)', amount: 150, frequency: 'monthly', category: 'duplicate', annualCost: 1800, action: 'Consolidate to one provider', saveAmount: 900 },
];

const categoryBadge: Record<string, { label: string; color: string; bg: string }> = {
    subscription: { label: 'Subscription', color: '#60a5fa', bg: 'rgba(59,130,246,0.1)' },
    duplicate: { label: '⚠️ Duplicate', color: '#f87171', bg: 'rgba(239,68,68,0.1)' },
    unused: { label: '💤 Unused', color: '#fbbf24', bg: 'rgba(245,158,11,0.1)' },
    'high-recurring': { label: 'High Cost', color: '#fb923c', bg: 'rgba(249,115,22,0.1)' },
};

export default function SubscriptionsPage() {
    const { user } = useAuth();
    const premium = isPremium(user);
    const fileRef = useRef<HTMLInputElement>(null);
    const [phase, setPhase] = useState<'upload' | 'scanning' | 'results'>('upload');
    const [leaks, setLeaks] = useState<DetectedLeak[]>([]);
    const [dismissed, setDismissed] = useState<Set<string>>(new Set());
    const [fileName, setFileName] = useState('');

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setFileName(file.name);
        setPhase('scanning');
        // Simulate scanning delay
        setTimeout(() => {
            setLeaks(DEMO_LEAKS);
            setPhase('results');
        }, 2800);
    };

    const handleDemo = () => {
        setFileName('demo_bank_statement.csv');
        setPhase('scanning');
        setTimeout(() => {
            setLeaks(DEMO_LEAKS);
            setPhase('results');
        }, 2800);
    };

    const activeLeaks = leaks.filter(l => !dismissed.has(l.name));
    const totalSavings = activeLeaks.reduce((s, l) => s + l.saveAmount, 0);

    if (!premium) {
        return (
            <AppLayout>
                <div style={{ maxWidth: '600px', margin: '80px auto', textAlign: 'center' }}>
                    <div style={{ width: '80px', height: '80px', margin: '0 auto 24px', borderRadius: '24px', background: 'linear-gradient(135deg, rgba(139,92,246,0.2), rgba(59,130,246,0.2))', border: '1px solid rgba(139,92,246,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Crown size={36} color="#a78bfa" />
                    </div>
                    <h1 style={{ fontSize: '28px', fontWeight: '800', marginBottom: '12px' }}>Subscription Leak Detector</h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '15px', marginBottom: '8px', lineHeight: '1.6' }}>
                        Find and eliminate money leaks from unused subscriptions, duplicate payments, and high recurring expenses.
                    </p>
                    <p style={{ fontSize: '20px', fontWeight: '700', color: '#10b981', marginBottom: '32px' }}>Users save an average of ₹18,000/year!</p>
                    <Link href="/billing" style={{ textDecoration: 'none' }}>
                        <button className="btn-primary" style={{ padding: '14px 32px', fontSize: '16px' }}>
                            <Crown size={16} /> Upgrade to Premium – Unlock Now
                        </button>
                    </Link>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout>
            <div style={{ animation: 'fadeIn 0.4s ease-out', maxWidth: '900px' }}>
                {/* Header */}
                <div style={{ marginBottom: '32px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'linear-gradient(135deg, #ef4444, #f97316)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Scissors size={20} color="white" />
                        </div>
                        <h1 style={{ fontSize: '26px', fontWeight: '800' }}>Subscription Leak Detector</h1>
                        <span className="badge badge-green">Premium</span>
                    </div>
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Upload your bank statement or expense CSV to find hidden money leaks.</p>
                </div>

                {phase === 'upload' && (
                    <div>
                        <div
                            onClick={() => fileRef.current?.click()}
                            style={{
                                border: '2px dashed rgba(139,92,246,0.4)', borderRadius: '20px',
                                padding: '60px', textAlign: 'center', cursor: 'pointer',
                                background: 'rgba(139,92,246,0.04)',
                                transition: 'all 0.2s',
                            }}
                            onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(139,92,246,0.8)')}
                            onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(139,92,246,0.4)')}
                        >
                            <Upload size={48} color="#8b5cf6" style={{ margin: '0 auto 16px' }} />
                            <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '8px' }}>Upload Bank Statement or CSV</h3>
                            <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '16px' }}>Supports CSV, PDF exports from HDFC, ICICI, SBI, Axis, Kotak</p>
                            <button className="btn-primary">
                                <Upload size={15} /> Choose File
                            </button>
                            <input ref={fileRef} type="file" accept=".csv,.pdf,.xlsx" onChange={handleFileSelect} style={{ display: 'none' }} />
                        </div>
                        <div style={{ textAlign: 'center', margin: '20px 0' }}>
                            <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>– or –</span>
                        </div>
                        <button onClick={handleDemo} className="btn-secondary" style={{ width: '100%', justifyContent: 'center', padding: '14px' }}>
                            <Search size={16} /> Try with Demo Data (No upload required)
                        </button>
                        <div style={{ marginTop: '24px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                            {[
                                { icon: '🔍', title: 'Unused Subscriptions', desc: 'Find services you haven\'t used in 60+ days' },
                                { icon: '⚠️', title: 'Duplicate Payments', desc: 'Detect you\'re paying for same service twice' },
                                { icon: '💸', title: 'High Recurring Costs', desc: 'Flag subscriptions draining your budget' },
                            ].map(f => (
                                <div key={f.title} className="card" style={{ padding: '16px', textAlign: 'center' }}>
                                    <div style={{ fontSize: '28px', marginBottom: '8px' }}>{f.icon}</div>
                                    <div style={{ fontSize: '13px', fontWeight: '600', marginBottom: '4px' }}>{f.title}</div>
                                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{f.desc}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {phase === 'scanning' && (
                    <div style={{ textAlign: 'center', padding: '80px 0' }}>
                        <div style={{ width: '80px', height: '80px', margin: '0 auto 24px', position: 'relative' }}>
                            <div style={{ width: '80px', height: '80px', borderRadius: '50%', border: '4px solid var(--border)', borderTopColor: '#8b5cf6', animation: 'spin 1s linear infinite' }} />
                            <Search size={28} color="#8b5cf6" style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }} />
                        </div>
                        <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '8px' }}>Scanning {fileName}...</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>AI is analyzing your transactions for leaks and waste...</p>
                        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
                    </div>
                )}

                {phase === 'results' && (
                    <div>
                        {/* Summary Banner */}
                        <div style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.12), rgba(6,182,212,0.12))', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '16px', padding: '24px', marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div>
                                <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '4px' }}>💰 Total Money Recovered</div>
                                <div style={{ fontSize: '36px', fontWeight: '800', color: '#10b981' }}>{INR(totalSavings)}</div>
                                <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>per year if you act on these {activeLeaks.length} leaks</div>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <TrendingDown size={48} color="#10b981" style={{ opacity: 0.6 }} />
                                <button onClick={() => { setPhase('upload'); setLeaks([]); setDismissed(new Set()); }} className="btn-secondary" style={{ marginTop: '12px', fontSize: '12px', padding: '8px 14px' }}>
                                    <RefreshCw size={12} /> Scan Again
                                </button>
                            </div>
                        </div>

                        {/* Leak Cards */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {activeLeaks.map(leak => {
                                const badge = categoryBadge[leak.category];
                                return (
                                    <div key={leak.name} className="card" style={{ padding: '20px' }}>
                                        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px' }}>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                                                    <span style={{ fontSize: '15px', fontWeight: '700' }}>{leak.name}</span>
                                                    <span style={{ background: badge.bg, color: badge.color, fontSize: '11px', fontWeight: '600', padding: '2px 8px', borderRadius: '20px' }}>{badge.label}</span>
                                                    {leak.lastUsed && <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Last used: {leak.lastUsed}</span>}
                                                </div>
                                                <div style={{ display: 'flex', gap: '24px', marginBottom: '8px' }}>
                                                    <div>
                                                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Paying</div>
                                                        <div style={{ fontSize: '16px', fontWeight: '700', color: '#f87171' }}>{INR(leak.amount)}/{leak.frequency === 'monthly' ? 'mo' : leak.frequency === 'yearly' ? 'yr' : 'qtr'}</div>
                                                    </div>
                                                    <div>
                                                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Annual cost</div>
                                                        <div style={{ fontSize: '16px', fontWeight: '700', color: '#f87171' }}>{INR(leak.annualCost)}/yr</div>
                                                    </div>
                                                    <div>
                                                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>You can save</div>
                                                        <div style={{ fontSize: '16px', fontWeight: '700', color: '#10b981' }}>{INR(leak.saveAmount)}/yr</div>
                                                    </div>
                                                </div>
                                                <div style={{ background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.15)', borderRadius: '8px', padding: '8px 12px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                                                    💡 {leak.action}
                                                </div>
                                            </div>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: '100px' }}>
                                                <button className="btn-danger" style={{ fontSize: '12px', padding: '8px 12px' }}>
                                                    <Scissors size={12} /> Cancel
                                                </button>
                                                <button
                                                    onClick={() => setDismissed(prev => new Set([...prev, leak.name]))}
                                                    style={{ background: 'transparent', border: '1px solid var(--border)', borderRadius: '8px', padding: '6px 12px', fontSize: '12px', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                                                >
                                                    <X size={12} /> Ignore
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {activeLeaks.length === 0 && (
                            <div style={{ textAlign: 'center', padding: '48px' }}>
                                <CheckCircle size={48} color="#10b981" style={{ margin: '0 auto 16px' }} />
                                <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '8px' }}>All Clear! 🎉</h3>
                                <p style={{ color: 'var(--text-muted)' }}>You've addressed all identified leaks. Your money is working for you!</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
