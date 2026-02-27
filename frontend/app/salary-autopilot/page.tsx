'use client';
import { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { useAuth, isPremium } from '@/contexts/AuthContext';
import { financeApi } from '@/lib/api';
import { Zap, Crown, CheckCircle, TrendingUp, Shield, Target, DollarSign, Bell, Play } from 'lucide-react';
import Link from 'next/link';

const INR = (n: number) => '₹' + Math.abs(n).toLocaleString('en-IN', { maximumFractionDigits: 0 });
const pct = (n: number) => `${Math.round(n)}%`;

interface Allocation {
    label: string;
    emoji: string;
    amount: number;
    percent: number;
    color: string;
    description: string;
    action: string;
}

export default function SalaryAutopilotPage() {
    const { user } = useAuth();
    const premium = isPremium(user);
    const [summary, setSummary] = useState<any>(null);
    const [salary, setSalary] = useState(0);
    const [customSalary, setCustomSalary] = useState('');
    const [allocations, setAllocations] = useState<Allocation[]>([]);
    const [activated, setActivated] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        financeApi.summary().then(r => {
            setSummary(r.data);
            const inc = r.data.monthlyIncome || 0;
            setSalary(inc);
            setCustomSalary(String(Math.round(inc)));
            if (inc > 0) buildAllocations(inc, r.data);
            setLoading(false);
        }).catch(() => setLoading(false));
    }, []);

    const buildAllocations = (amount: number, data?: any) => {
        const emi = data?.monthlyEmiTotal || summary?.monthlyEmiTotal || 0;
        const expenses = data?.monthlyExpenses || summary?.monthlyExpenses || 0;
        const fixed = emi + expenses;
        const remaining = amount - fixed;
        const sipAmount = Math.max(0, Math.round(remaining * 0.4));
        const emergency = Math.max(0, Math.round(remaining * 0.2));
        const goals = Math.max(0, Math.round(remaining * 0.25));
        const buffer = Math.max(0, remaining - sipAmount - emergency - goals);

        setAllocations([
            { label: 'Fixed Bills & EMI', emoji: '🏠', amount: fixed, percent: (fixed / amount) * 100, color: '#ef4444', description: 'Rent, utilities, loan EMIs – pay these first', action: 'Auto-pay via bank mandates' },
            { label: 'SIP & Investments', emoji: '📈', amount: sipAmount, percent: (sipAmount / amount) * 100, color: '#8b5cf6', description: 'Wealth building through mutual funds & SIPs', action: `Invest ₹${sipAmount.toLocaleString('en-IN')} in SIPs` },
            { label: 'Emergency Fund', emoji: '🛡️', amount: emergency, percent: (emergency / amount) * 100, color: '#06b6d4', description: 'Build 6-month safety net for security', action: 'Transfer to liquid fund' },
            { label: 'Goal Savings', emoji: '🎯', amount: goals, percent: (goals / amount) * 100, color: '#10b981', description: 'Towards house, vacation, education goals', action: 'Move to goal-specific account' },
            { label: 'Monthly Buffer', emoji: '💰', amount: buffer, percent: (buffer / amount) * 100, color: '#f59e0b', description: 'Guilt-free spending + unexpected expenses', action: 'Use for leisure & shopping' },
        ]);
    };

    const handleRecalculate = () => {
        const val = parseFloat(customSalary);
        if (val > 0) { setSalary(val); buildAllocations(val); }
    };

    if (!premium) {
        return (
            <AppLayout>
                <div style={{ maxWidth: '600px', margin: '80px auto', textAlign: 'center' }}>
                    <div style={{ width: '80px', height: '80px', margin: '0 auto 24px', borderRadius: '24px', background: 'linear-gradient(135deg, rgba(139,92,246,0.2), rgba(59,130,246,0.2))', border: '1px solid rgba(139,92,246,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Zap size={36} color="#a78bfa" />
                    </div>
                    <h1 style={{ fontSize: '28px', fontWeight: '800', marginBottom: '12px' }}>Salary Day Autopilot</h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '15px', marginBottom: '32px', lineHeight: '1.6' }}>
                        On salary day, your money automatically gets allocated to bills, SIPs, emergency fund, and goals. Feel the relief of zero financial decisions.
                    </p>
                    <Link href="/billing" style={{ textDecoration: 'none' }}>
                        <button className="btn-primary" style={{ padding: '14px 32px', fontSize: '16px' }}>
                            <Crown size={16} /> Upgrade to Premium – Unlock Autopilot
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
                        <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'linear-gradient(135deg, #667eea, #764ba2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Zap size={20} color="white" />
                        </div>
                        <h1 style={{ fontSize: '26px', fontWeight: '800' }}>💰 Salary Day Autopilot</h1>
                        <span className="badge badge-green">Premium</span>
                    </div>
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Your salary is automatically allocated the moment it arrives. Zero stress, maximum wealth.</p>
                </div>

                {/* Salary Input */}
                <div className="card" style={{ padding: '24px', marginBottom: '24px' }}>
                    <h3 style={{ fontWeight: '700', marginBottom: '16px', fontSize: '15px' }}>⚙️ Configure Your Salary</h3>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
                        <div style={{ flex: 1 }}>
                            <label className="label">Monthly Take-Home Salary</label>
                            <div style={{ position: 'relative' }}>
                                <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '16px', fontWeight: '600' }}>₹</span>
                                <input
                                    type="number"
                                    className="input-field"
                                    value={customSalary}
                                    onChange={e => setCustomSalary(e.target.value)}
                                    style={{ paddingLeft: '28px' }}
                                    placeholder="50000"
                                />
                            </div>
                        </div>
                        <button onClick={handleRecalculate} className="btn-primary" style={{ padding: '12px 24px' }}>
                            <Play size={14} /> Calculate Plan
                        </button>
                    </div>
                    {salary > 0 && (
                        <div style={{ marginTop: '12px', padding: '8px 12px', background: 'rgba(16,185,129,0.08)', borderRadius: '8px', fontSize: '13px', color: '#34d399' }}>
                            ✅ Autopilot plan ready for {INR(salary)}/month salary
                        </div>
                    )}
                </div>

                {allocations.length > 0 && (
                    <>
                        {/* Visual bar */}
                        <div className="card" style={{ padding: '24px', marginBottom: '24px' }}>
                            <h3 style={{ fontWeight: '700', marginBottom: '16px', fontSize: '15px' }}>📊 Your Money Distribution</h3>
                            <div style={{ display: 'flex', borderRadius: '12px', overflow: 'hidden', height: '48px', marginBottom: '16px' }}>
                                {allocations.map(a => (
                                    <div
                                        key={a.label}
                                        style={{ width: `${a.percent}%`, background: a.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', color: 'white', fontWeight: '700', transition: 'width 0.6s ease' }}
                                        title={`${a.label}: ${INR(a.amount)}`}
                                    >
                                        {a.percent > 10 ? a.emoji : ''}
                                    </div>
                                ))}
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                                {allocations.map(a => (
                                    <div key={a.label} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px' }}>
                                        <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: a.color }} />
                                        <span style={{ color: 'var(--text-secondary)' }}>{a.emoji} {a.label}</span>
                                        <span style={{ fontWeight: '700' }}>{pct(a.percent)}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Allocation Cards */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                            {allocations.map(a => (
                                <div key={a.label} className="card" style={{ padding: '20px', borderLeft: `3px solid ${a.color}` }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                                        <div>
                                            <div style={{ fontSize: '20px', marginBottom: '4px' }}>{a.emoji}</div>
                                            <div style={{ fontWeight: '700', fontSize: '14px' }}>{a.label}</div>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <div style={{ fontSize: '22px', fontWeight: '800', color: a.color }}>{INR(a.amount)}</div>
                                            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{pct(a.percent)} of salary</div>
                                        </div>
                                    </div>
                                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '10px', lineHeight: '1.5' }}>{a.description}</p>
                                    <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: '8px', padding: '8px 10px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                                        🎯 {a.action}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Activate Button */}
                        {!activated ? (
                            <button
                                onClick={() => setActivated(true)}
                                className="btn-primary"
                                style={{ width: '100%', justifyContent: 'center', padding: '16px', fontSize: '16px', borderRadius: '16px' }}
                            >
                                <Bell size={18} /> Activate Salary Day Reminders & Autopilot
                            </button>
                        ) : (
                            <div style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.1), rgba(6,182,212,0.1))', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '16px', padding: '24px', textAlign: 'center' }}>
                                <CheckCircle size={36} color="#10b981" style={{ margin: '0 auto 12px' }} />
                                <h3 style={{ fontWeight: '700', fontSize: '18px', marginBottom: '6px' }}>🎉 Salary Day Autopilot Activated!</h3>
                                <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
                                    You'll get reminders every salary day to execute this plan. Your financial future is now on autopilot.
                                </p>
                            </div>
                        )}
                    </>
                )}
            </div>
        </AppLayout>
    );
}
