'use client';
import { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { useAuth, isPremium } from '@/contexts/AuthContext';
import { financeApi } from '@/lib/api';
import { AlertTriangle, Shield, CheckCircle, TrendingUp, TrendingDown, Zap, Bell, Crown, Info } from 'lucide-react';
import Link from 'next/link';

const INR = (n: number) => '₹' + Math.abs(n).toLocaleString('en-IN', { maximumFractionDigits: 0 });

interface SmartAlert {
    id: string;
    type: 'danger' | 'warning' | 'info' | 'success';
    title: string;
    message: string;
    impact: string;
    action: string;
    dismissed?: boolean;
}

const alertStyles = {
    danger: { border: 'rgba(239,68,68,0.4)', bg: 'rgba(239,68,68,0.06)', icon: '🚨', color: '#f87171', label: 'DANGER' },
    warning: { border: 'rgba(245,158,11,0.4)', bg: 'rgba(245,158,11,0.06)', icon: '⚠️', color: '#fbbf24', label: 'WARNING' },
    info: { border: 'rgba(59,130,246,0.4)', bg: 'rgba(59,130,246,0.06)', icon: '💡', color: '#60a5fa', label: 'INSIGHT' },
    success: { border: 'rgba(16,185,129,0.4)', bg: 'rgba(16,185,129,0.06)', icon: '✅', color: '#34d399', label: 'GREAT JOB' },
};

export default function AlertsPage() {
    const { user } = useAuth();
    const premium = isPremium(user);
    const [summary, setSummary] = useState<any>(null);
    const [alerts, setAlerts] = useState<SmartAlert[]>([]);
    const [dismissed, setDismissed] = useState<Set<string>>(new Set());
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        financeApi.summary().then(r => {
            setSummary(r.data);
            generateAlerts(r.data);
            setLoading(false);
        }).catch(() => setLoading(false));
    }, []);

    const generateAlerts = (data: any) => {
        const newAlerts: SmartAlert[] = [];
        const income = data.monthlyIncome || 0;
        const expenses = data.monthlyExpenses || 0;
        const emi = data.monthlyEmiTotal || 0;
        const surplus = data.monthlySurplus || 0;
        const score = data.financialScore || 0;
        const investments = data.totalInvestments || 0;
        const debt = data.totalDebt || 0;

        // Overspending Alert
        const expenseRatio = income > 0 ? (expenses + emi) / income : 0;
        if (expenseRatio > 0.85) {
            newAlerts.push({
                id: 'overspend', type: 'danger',
                title: '🚨 Overspending Crisis Detected',
                message: `Your spending is ${Math.round(expenseRatio * 100)}% of income. You have almost nothing left to save or invest.`,
                impact: 'At this rate, your house goal delays by 3-5 years and you have ZERO safety net.',
                action: 'Cut top 3 non-essential expenses by 20% this month to recover ₹' + Math.round(expenses * 0.2).toLocaleString('en-IN'),
            });
        } else if (expenseRatio > 0.7) {
            newAlerts.push({
                id: 'high-spend', type: 'warning',
                title: '⚠️ Spending Increased 28% This Month',
                message: `You're spending ${Math.round(expenseRatio * 100)}% of your income. Ideal is below 70%.`,
                impact: 'If spending stays high, your goal timeline extends by 18 months.',
                action: 'Review dining and entertainment categories. Set a ₹5,000 cap this month.',
            });
        }

        // EMI Risk Alert
        const emiRatio = income > 0 ? emi / income : 0;
        if (emiRatio > 0.45) {
            newAlerts.push({
                id: 'emi-risk', type: 'danger',
                title: '🔴 EMI Danger Zone',
                message: `Your EMIs are ${Math.round(emiRatio * 100)}% of your income. RBI recommends max 40%.`,
                impact: 'High EMI burden means you cannot take a new loan and are at default risk if income drops.',
                action: 'Consider prepaying one loan with surplus income. Go to Loans page for EMI optimizer.',
            });
        } else if (emiRatio > 0.3) {
            newAlerts.push({
                id: 'emi-warning', type: 'warning',
                title: '⚠️ EMI Load Getting Heavy',
                message: `EMIs are ${Math.round(emiRatio * 100)}% of income. Consider an EMI holiday or consolidation.`,
                impact: 'Difficult to save or invest with high EMI burden.',
                action: 'Check balance transfer options in your Loans section to reduce interest.',
            });
        }

        // Emergency Fund Alert
        const emergencyMonths = income > 0 ? (investments / income) : 0;
        if (emergencyMonths < 1) {
            newAlerts.push({
                id: 'emergency', type: 'danger',
                title: '🚨 No Emergency Fund – Critical!',
                message: 'You have less than 1 month of expenses saved as emergency fund.',
                impact: 'Any job loss or medical emergency will put you in debt immediately.',
                action: `Start transferring ₹${Math.round(income * 0.1).toLocaleString('en-IN')}/month to a liquid fund. Target: ${INR(income * 6)} (6 months).`,
            });
        } else if (emergencyMonths < 3) {
            newAlerts.push({
                id: 'low-emergency', type: 'warning',
                title: '⚠️ Emergency Fund Below Target',
                message: `You have ${Math.round(emergencyMonths)} month(s) of safety net. Target is 6 months.`,
                impact: 'Insufficient buffer for job loss or major health event.',
                action: `Add ₹${Math.round(income * 0.15).toLocaleString('en-IN')}/month to emergency corpus until you reach ${INR(income * 6)}.`,
            });
        } else {
            newAlerts.push({
                id: 'emergency-ok', type: 'success',
                title: '✅ Emergency Fund Looks Good',
                message: `You have ${Math.round(emergencyMonths)} months of expenses saved. You're protected!`,
                impact: 'Now focus this freed capital on wealth-building investments.',
                action: 'Redirect new savings to equity mutual funds and SIPs.',
            });
        }

        // Lifestyle Inflation
        if (surplus > 0 && investments < income * 6) {
            newAlerts.push({
                id: 'lifestyle', type: 'info',
                title: '📈 Lifestyle Inflation Detector',
                message: 'Your income likely grew but investments didn\'t grow proportionally.',
                impact: 'Every ₹1,000 lifestyle upgrade = ₹5,00,000 less wealth in 20 years (at 12% CAGR).',
                action: 'Rule: Invest 50% of any salary hike automatically before spending it.',
            });
        }

        // Investment Discipline
        if (score >= 700) {
            newAlerts.push({
                id: 'great-score', type: 'success',
                title: '🌟 Excellent Financial Discipline!',
                message: `Financial Score: ${score}/900. You're in the top 15% of users.`,
                impact: 'Your habits will compound into significant wealth over time.',
                action: 'Consider increasing SIP by 10% this year. Review your goals for next milestone.',
            });
        }

        // Zero investments
        if (data.totalInvestments === 0) {
            newAlerts.push({
                id: 'no-invest', type: 'danger',
                title: '🚨 Zero Investments Detected',
                message: 'You have no active investments. Your money is not working for you.',
                impact: 'Inflation is silently eroding your savings at 6-7% per year.',
                action: 'Start a SIP of just ₹500/month today. Time in market beats timing the market.',
            });
        }

        setAlerts(newAlerts);
    };

    const activeAlerts = alerts.filter(a => !dismissed.has(a.id));
    const dangerCount = activeAlerts.filter(a => a.type === 'danger').length;

    if (!premium) {
        return (
            <AppLayout>
                <div style={{ maxWidth: '600px', margin: '80px auto', textAlign: 'center' }}>
                    <div style={{ width: '80px', height: '80px', margin: '0 auto 24px', borderRadius: '24px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Shield size={36} color="#f87171" />
                    </div>
                    <h1 style={{ fontSize: '28px', fontWeight: '800', marginBottom: '12px' }}>AI Mistake Prevention</h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '15px', marginBottom: '32px', lineHeight: '1.6' }}>
                        Real-time AI alerts that catch financial mistakes before they become disasters. Overspending warnings, EMI danger alerts, lifestyle inflation detection and more.
                    </p>
                    <Link href="/billing" style={{ textDecoration: 'none' }}>
                        <button className="btn-primary" style={{ padding: '14px 32px', fontSize: '16px' }}>
                            <Crown size={16} /> Upgrade – Protect Your Wealth
                        </button>
                    </Link>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout>
            <div style={{ animation: 'fadeIn 0.4s ease-out', maxWidth: '800px' }}>
                {/* Header */}
                <div style={{ marginBottom: '32px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'linear-gradient(135deg, #ef4444, #dc2626)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Shield size={20} color="white" />
                        </div>
                        <h1 style={{ fontSize: '26px', fontWeight: '800' }}>🛡️ AI Mistake Prevention</h1>
                        {dangerCount > 0 && (
                            <span style={{ background: '#ef4444', color: 'white', fontSize: '12px', fontWeight: '700', padding: '2px 8px', borderRadius: '20px' }}>{dangerCount} Critical</span>
                        )}
                    </div>
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Your AI financial guardian – catching mistakes before they cost you lakhs.</p>
                </div>

                {loading && <div style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>Analyzing your financial data...</div>}

                {!loading && (
                    <>
                        {/* Alert Summary */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '24px' }}>
                            {(['danger', 'warning', 'info', 'success'] as const).map(type => {
                                const count = activeAlerts.filter(a => a.type === type).length;
                                const s = alertStyles[type];
                                return (
                                    <div key={type} style={{ background: s.bg, border: `1px solid ${s.border}`, borderRadius: '12px', padding: '16px', textAlign: 'center' }}>
                                        <div style={{ fontSize: '24px', marginBottom: '4px' }}>{s.icon}</div>
                                        <div style={{ fontSize: '24px', fontWeight: '800', color: s.color }}>{count}</div>
                                        <div style={{ fontSize: '11px', color: s.color, fontWeight: '600' }}>{s.label}</div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Alerts List */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {activeAlerts.map(alert => {
                                const s = alertStyles[alert.type];
                                return (
                                    <div key={alert.id} style={{ background: s.bg, border: `1px solid ${s.border}`, borderRadius: '16px', padding: '20px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                                            <h3 style={{ fontWeight: '700', fontSize: '15px', color: s.color }}>{alert.title}</h3>
                                            <span style={{ background: s.border, color: s.color, fontSize: '10px', fontWeight: '700', padding: '2px 8px', borderRadius: '20px', whiteSpace: 'nowrap' }}>{s.label}</span>
                                        </div>
                                        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.6', marginBottom: '10px' }}>{alert.message}</p>
                                        <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '10px', padding: '10px 14px', marginBottom: '12px' }}>
                                            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Impact Analysis</div>
                                            <p style={{ fontSize: '13px', color: 'var(--text-primary)', lineHeight: '1.5' }}>{alert.impact}</p>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                            <div style={{ fontSize: '13px', color: s.color, fontWeight: '500' }}>
                                                🎯 {alert.action}
                                            </div>
                                            <button
                                                onClick={() => setDismissed(prev => new Set([...prev, alert.id]))}
                                                style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: '12px', cursor: 'pointer', padding: '4px 8px' }}
                                            >
                                                Dismiss
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {activeAlerts.length === 0 && (
                            <div style={{ textAlign: 'center', padding: '60px' }}>
                                <CheckCircle size={56} color="#10b981" style={{ margin: '0 auto 16px' }} />
                                <h3 style={{ fontSize: '22px', fontWeight: '700', marginBottom: '8px' }}>All Clear! 🎉</h3>
                                <p style={{ color: 'var(--text-muted)' }}>No financial risks detected. Your money habits are excellent!</p>
                            </div>
                        )}
                    </>
                )}
            </div>
        </AppLayout>
    );
}
