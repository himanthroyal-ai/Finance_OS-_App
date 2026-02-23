'use client';
import { useEffect, useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { financeApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import {
    PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip,
    ResponsiveContainer, Legend
} from 'recharts';
import { TrendingUp, TrendingDown, Wallet, Star, Target, Bot, ArrowRight } from 'lucide-react';
import Link from 'next/link';

const INR = (n: number) => '₹' + Math.abs(n).toLocaleString('en-IN', { maximumFractionDigits: 0 });

const COLORS = ['#667eea', '#764ba2', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const scoreColor = (s: number) => s >= 750 ? '#10b981' : s >= 600 ? '#f59e0b' : '#ef4444';
const scoreLabel = (s: number) => s >= 750 ? 'Excellent' : s >= 600 ? 'Good' : 'Needs Work';

interface Summary {
    monthlyIncome: number; monthlyExpenses: number; monthlyEmiTotal: number;
    monthlySurplus: number; totalInvestments: number; totalDebt: number;
    netWorth: number; financialScore: number; riskProfile: string;
    goals: any[]; expensesByCategory: Record<string, number>;
    investmentsByType: Record<string, number>;
}

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload?.length) {
        return (
            <div style={{ background: '#1e293b', border: '1px solid #1e2d45', borderRadius: '8px', padding: '10px 14px' }}>
                {label && <p style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>{label}</p>}
                {payload.map((p: any) => (
                    <p key={p.name} style={{ color: p.color || '#f1f5f9', fontSize: '13px', fontWeight: '600' }}>
                        {p.name}: {INR(p.value)}
                    </p>
                ))}
            </div>
        );
    }
    return null;
};

export default function DashboardPage() {
    const { user } = useAuth();
    const [summary, setSummary] = useState<Summary | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        financeApi.summary().then(r => { setSummary(r.data); setLoading(false); }).catch(() => setLoading(false));
    }, []);

    if (loading) return (
        <AppLayout>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', border: '3px solid var(--border)', borderTopColor: '#667eea', animation: 'spin 1s linear infinite', margin: '0 auto 12px' }} />
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Loading your financial data...</p>
                    <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
                </div>
            </div>
        </AppLayout>
    );

    const pieData = Object.entries(summary?.investmentsByType || {}).map(([name, value]) => ({ name, value }));
    const expenseData = Object.entries(summary?.expensesByCategory || {}).map(([name, value]) => ({ name, value }));

    return (
        <AppLayout>
            <div style={{ animation: 'fadeIn 0.4s ease-out' }}>
                {/* Header */}
                <div style={{ marginBottom: '32px' }}>
                    <h1 style={{ fontSize: '26px', fontWeight: '800', marginBottom: '4px' }}>
                        Good evening, {user?.name?.split(' ')[0]} 👋
                    </h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
                        Here&apos;s your financial overview for {new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
                    </p>
                </div>

                {/* Top Stats Row */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
                    <StatCard
                        title="Net Worth"
                        value={INR(summary?.netWorth || 0)}
                        icon={<Wallet size={20} />}
                        color="#667eea"
                        sub={summary?.netWorth && summary.netWorth >= 0 ? '📈 Growing' : '📉 Negative'}
                    />
                    <StatCard
                        title="Monthly Income"
                        value={INR(summary?.monthlyIncome || 0)}
                        icon={<TrendingUp size={20} />}
                        color="#10b981"
                        sub={`Surplus: ${INR(summary?.monthlySurplus || 0)}`}
                    />
                    <StatCard
                        title="Monthly Expenses"
                        value={INR((summary?.monthlyExpenses || 0) + (summary?.monthlyEmiTotal || 0))}
                        icon={<TrendingDown size={20} />}
                        color="#f59e0b"
                        sub={`EMIs: ${INR(summary?.monthlyEmiTotal || 0)}`}
                    />
                    <StatCard
                        title="Financial Score"
                        value={`${summary?.financialScore || 0}`}
                        icon={<Star size={20} />}
                        color={scoreColor(summary?.financialScore || 0)}
                        sub={scoreLabel(summary?.financialScore || 0) + ' / 900'}
                        isScore
                    />
                </div>

                {/* Charts Row */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                    {/* Asset Allocation Pie */}
                    <div className="card" style={{ padding: '24px' }}>
                        <h3 style={{ fontWeight: '700', marginBottom: '20px', fontSize: '15px' }}>💼 Asset Allocation</h3>
                        {pieData.length > 0 ? (
                            <ResponsiveContainer width="100%" height={220}>
                                <PieChart>
                                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={65} outerRadius={95} paddingAngle={3} dataKey="value">
                                        {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                                    </Pie>
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend formatter={(v) => <span style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{v}</span>} />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <EmptyState msg="No investments added yet" link="/investments" linkText="Add Investments" />
                        )}
                    </div>

                    {/* Expense Breakdown Bar */}
                    <div className="card" style={{ padding: '24px' }}>
                        <h3 style={{ fontWeight: '700', marginBottom: '20px', fontSize: '15px' }}>📊 Expense Breakdown</h3>
                        {expenseData.length > 0 ? (
                            <ResponsiveContainer width="100%" height={220}>
                                <BarChart data={expenseData} margin={{ left: 0, right: 0 }}>
                                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Bar dataKey="value" name="Amount" fill="#667eea" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <EmptyState msg="No expenses tracked yet" link="/onboarding" linkText="Add Expenses" />
                        )}
                    </div>
                </div>

                {/* Goals + AI Advisor Row */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    {/* Goal Progress */}
                    <div className="card" style={{ padding: '24px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h3 style={{ fontWeight: '700', fontSize: '15px' }}>🎯 Financial Goals</h3>
                            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{summary?.goals?.length || 0} goals</span>
                        </div>
                        {summary?.goals?.length ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                {summary.goals.slice(0, 4).map((g: any) => (
                                    <div key={g.id}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                                            <span style={{ fontSize: '13px', fontWeight: '500' }}>{g.name}</span>
                                            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{INR(g.savedAmount)} / {INR(g.targetAmount)}</span>
                                        </div>
                                        <div className="progress-bar">
                                            <div className="progress-fill" style={{ width: `${Math.min(100, g.progress)}%` }} />
                                        </div>
                                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>{g.progress?.toFixed(1)}% complete</div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <EmptyState msg="No goals set yet" link="/onboarding" linkText="Set Goals" />
                        )}
                    </div>

                    {/* AI Summary */}
                    <div className="card" style={{ padding: '24px', background: 'linear-gradient(135deg, rgba(102,126,234,0.08), rgba(118,75,162,0.08))', borderColor: 'rgba(139,92,246,0.2)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'linear-gradient(135deg,#667eea,#764ba2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Bot size={16} color="white" />
                            </div>
                            <h3 style={{ fontWeight: '700', fontSize: '15px' }}>AI Financial Insights</h3>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
                            {summary && (
                                <>
                                    {summary.monthlySurplus > 0 ? (
                                        <InsightCard type="positive" text={`Great! You save ${INR(summary.monthlySurplus)}/month. Consider investing ${INR(summary.monthlySurplus * 0.6)} in SIPs.`} />
                                    ) : (
                                        <InsightCard type="warning" text={`Your expenses exceed income by ${INR(Math.abs(summary.monthlySurplus))}. Immediate budget optimization needed.`} />
                                    )}
                                    {summary.financialScore < 600 && (
                                        <InsightCard type="warning" text="Your financial score is below 600. Focus on reducing debt and increasing savings rate." />
                                    )}
                                    {summary.totalDebt > 0 && (
                                        <InsightCard type="info" text={`Active debt: ${INR(summary.totalDebt)}. Use the Snowball strategy for faster payoff.`} />
                                    )}
                                    {summary.totalInvestments === 0 && (
                                        <InsightCard type="info" text="Start a SIP of even ₹500/month today. ₹5,000/month at 12% CAGR = ₹35L in 15 years!" />
                                    )}
                                </>
                            )}
                        </div>

                        <Link href="/advisor" style={{ textDecoration: 'none' }}>
                            <button className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                                <Bot size={15} /> Ask AI Advisor <ArrowRight size={14} />
                            </button>
                        </Link>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

function StatCard({ title, value, icon, color, sub, isScore }: any) {
    return (
        <div className="stat-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '500' }}>{title}</span>
                <div style={{ color, opacity: 0.8 }}>{icon}</div>
            </div>
            <div style={{ fontSize: isScore ? '32px' : '24px', fontWeight: '800', color, lineHeight: 1, marginBottom: '6px' }}>{value}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{sub}</div>
        </div>
    );
}

function InsightCard({ type, text }: { type: 'positive' | 'warning' | 'info'; text: string }) {
    const styles: Record<string, any> = {
        positive: { bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.2)', icon: '✅' },
        warning: { bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.2)', icon: '⚠️' },
        info: { bg: 'rgba(59,130,246,0.08)', border: 'rgba(59,130,246,0.2)', icon: '💡' },
    };
    const s = styles[type];
    return (
        <div style={{ background: s.bg, border: `1px solid ${s.border}`, borderRadius: '10px', padding: '10px 12px', display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '14px' }}>{s.icon}</span>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>{text}</p>
        </div>
    );
}

function EmptyState({ msg, link, linkText }: { msg: string; link: string; linkText: string }) {
    return (
        <div style={{ textAlign: 'center', padding: '32px 0' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '12px' }}>{msg}</p>
            <Link href={link} style={{ textDecoration: 'none' }}>
                <button className="btn-secondary" style={{ fontSize: '13px', padding: '8px 16px' }}>
                    <ArrowRight size={14} /> {linkText}
                </button>
            </Link>
        </div>
    );
}
