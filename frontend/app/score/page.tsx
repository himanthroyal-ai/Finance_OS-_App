'use client';
import { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { useAuth, isPremium } from '@/contexts/AuthContext';
import { financeApi } from '@/lib/api';
import { Star, Crown, TrendingUp, Shield, Target, Zap, Award, ChevronRight, Lock } from 'lucide-react';
import Link from 'next/link';

const INR = (n: number) => '₹' + Math.abs(n).toLocaleString('en-IN', { maximumFractionDigits: 0 });

interface ScoreCategory {
    key: string;
    label: string;
    emoji: string;
    score: number;
    maxScore: number;
    color: string;
    status: string;
    tip: string;
}

const scoreLevel = (s: number) => {
    if (s >= 850) return { label: 'Elite', color: '#10b981', emoji: '👑' };
    if (s >= 700) return { label: 'Excellent', color: '#34d399', emoji: '🌟' };
    if (s >= 550) return { label: 'Good', color: '#f59e0b', emoji: '⭐' };
    if (s >= 400) return { label: 'Fair', color: '#fb923c', emoji: '📈' };
    return { label: 'Needs Work', color: '#ef4444', emoji: '🔴' };
};

function CircularScore({ score, max, size = 160 }: { score: number; max: number; size?: number }) {
    const pct = score / max;
    const r = (size - 20) / 2;
    const circumference = 2 * Math.PI * r;
    const dash = pct * circumference;
    const level = scoreLevel(score);

    return (
        <div style={{ position: 'relative', width: size, height: size, margin: '0 auto' }}>
            <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
                <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--border)" strokeWidth="10" />
                <circle
                    cx={size / 2} cy={size / 2} r={r} fill="none"
                    stroke={level.color} strokeWidth="12"
                    strokeDasharray={`${dash} ${circumference}`}
                    strokeLinecap="round"
                    style={{ filter: `drop-shadow(0 0 8px ${level.color}80)`, transition: 'stroke-dasharray 1s ease' }}
                />
            </svg>
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
                <div style={{ fontSize: size > 120 ? '36px' : '24px', fontWeight: '900', color: level.color, lineHeight: 1 }}>{score}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>/ {max}</div>
                <div style={{ fontSize: '16px', marginTop: '2px' }}>{level.emoji}</div>
            </div>
        </div>
    );
}

export default function ScorePage() {
    const { user } = useAuth();
    const premium = isPremium(user);
    const [summary, setSummary] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [categories, setCategories] = useState<ScoreCategory[]>([]);
    const [totalScore, setTotalScore] = useState(0);

    useEffect(() => {
        financeApi.summary().then(r => {
            const data = r.data;
            setSummary(data);
            buildScore(data);
            setLoading(false);
        }).catch(() => setLoading(false));
    }, []);

    const buildScore = (data: any) => {
        const income = data.monthlyIncome || 0;
        const expenses = data.monthlyExpenses || 0;
        const emi = data.monthlyEmiTotal || 0;
        const investments = data.totalInvestments || 0;
        const debt = data.totalDebt || 0;
        const surplus = data.monthlySurplus || 0;
        const goals = data.goals?.length || 0;

        // Savings Score (0-250)
        const savingsRate = income > 0 ? surplus / income : 0;
        const savingsScore = Math.round(Math.min(250, savingsRate > 0.3 ? 250 : savingsRate > 0.2 ? 200 : savingsRate > 0.1 ? 150 : savingsRate > 0 ? 100 : 30));

        // Debt Health (0-200)
        const emiRatio = income > 0 ? emi / income : 0;
        const debtScore = Math.round(emiRatio < 0.1 ? 200 : emiRatio < 0.2 ? 180 : emiRatio < 0.3 ? 140 : emiRatio < 0.4 ? 100 : 50);

        // Emergency Readiness (0-200)
        const emergencyMonths = income > 0 ? investments / income : 0;
        const emergencyScore = Math.round(emergencyMonths >= 6 ? 200 : emergencyMonths >= 3 ? 160 : emergencyMonths >= 1 ? 100 : 30);

        // Investment Discipline (0-200)
        const investRate = income > 0 ? (investments / (income * 12)) : 0;
        const investScore = Math.round(investRate > 3 ? 200 : investRate > 1.5 ? 160 : investRate > 0.5 ? 120 : investments > 0 ? 80 : 20);

        // Goal Planning (0-150)
        const goalScore = Math.round(goals >= 4 ? 150 : goals >= 2 ? 120 : goals >= 1 ? 90 : 20);

        const total = savingsScore + debtScore + emergencyScore + investScore + goalScore;
        setTotalScore(Math.min(1000, total));

        setCategories([
            {
                key: 'savings', label: 'Savings Ratio', emoji: '💰', score: savingsScore, maxScore: 250, color: '#10b981',
                status: savingsRate > 0.2 ? 'On track' : 'Needs improvement',
                tip: savingsRate > 0.2 ? 'Great savings! Try to push to 30%+ for faster wealth.' : `Save ${INR(income * 0.2)}/month more to score 200/250 in this category.`,
            },
            {
                key: 'debt', label: 'Debt Health', emoji: '🏦', score: debtScore, maxScore: 200, color: '#8b5cf6',
                status: emiRatio < 0.3 ? 'Healthy' : 'High EMI burden',
                tip: emiRatio < 0.3 ? 'EMI load is manageable. Great discipline!' : 'Reduce EMIs below 30% of income. Consider prepayment.',
            },
            {
                key: 'emergency', label: 'Emergency Fund', emoji: '🛡️', score: emergencyScore, maxScore: 200, color: '#06b6d4',
                status: emergencyMonths >= 3 ? 'Protected' : 'Vulnerable',
                tip: emergencyMonths >= 6 ? 'You have a 6-month safety net. Perfect!' : `Build ${INR(income * 6)} emergency corpus. You need ${INR(Math.max(0, income * 6 - investments))} more.`,
            },
            {
                key: 'invest', label: 'Investment Discipline', emoji: '📈', score: investScore, maxScore: 200, color: '#f59e0b',
                status: investments > 0 ? 'Investing' : 'Not investing',
                tip: investments > 0 ? 'Keep increasing SIP by 10% each year.' : 'Start a SIP of ₹500/month today. Every rupee counts!',
            },
            {
                key: 'goals', label: 'Goal Planning', emoji: '🎯', score: goalScore, maxScore: 150, color: '#ec4899',
                status: goals > 0 ? `${goals} goals active` : 'No goals set',
                tip: goals >= 2 ? 'Multiple goals show excellent financial planning!' : 'Set at least 3 financial goals to unlock full score.',
            },
        ]);
    };

    const level = scoreLevel(totalScore);

    return (
        <AppLayout>
            <div style={{ animation: 'fadeIn 0.4s ease-out', maxWidth: '900px' }}>
                {/* Header */}
                <div style={{ marginBottom: '32px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'linear-gradient(135deg, #f59e0b, #ec4899)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Star size={20} color="white" />
                        </div>
                        <h1 style={{ fontSize: '26px', fontWeight: '800' }}>⭐ Finance Score</h1>
                        <span className="badge badge-orange">Gamified</span>
                    </div>
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Your comprehensive wealth health score (0-1000). Improve it to build lasting wealth.</p>
                </div>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>Calculating your score...</div>
                ) : (
                    <>
                        {/* Score Hero */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px', marginBottom: '24px' }}>
                            <div className="card" style={{ padding: '32px', textAlign: 'center', background: `linear-gradient(135deg, rgba(${level.color === '#10b981' ? '16,185,129' : level.color === '#f59e0b' ? '245,158,11' : '239,68,68'},0.08), rgba(102,126,234,0.05))` }}>
                                <CircularScore score={totalScore} max={1000} size={180} />
                                <div style={{ marginTop: '20px' }}>
                                    <div style={{ fontSize: '24px', fontWeight: '800', color: level.color }}>{level.label} {level.emoji}</div>
                                    <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
                                        {totalScore >= 700 ? 'Top 20% of users' : totalScore >= 550 ? 'Top 45% of users' : 'Keep improving!'}
                                    </div>
                                </div>
                            </div>

                            <div className="card" style={{ padding: '24px' }}>
                                <h3 style={{ fontWeight: '700', fontSize: '15px', marginBottom: '20px' }}>📊 Score Breakdown</h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                                    {categories.map(cat => (
                                        <div key={cat.key}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <span>{cat.emoji}</span>
                                                    <span style={{ fontSize: '13px', fontWeight: '500' }}>{cat.label}</span>
                                                    <span style={{ fontSize: '11px', color: cat.score / cat.maxScore > 0.6 ? '#34d399' : '#fbbf24', fontWeight: '600' }}>{cat.status}</span>
                                                </div>
                                                <span style={{ fontSize: '13px', fontWeight: '700', color: cat.color }}>{cat.score}/{cat.maxScore}</span>
                                            </div>
                                            <div className="progress-bar" style={{ height: '6px' }}>
                                                <div className="progress-fill" style={{ width: `${(cat.score / cat.maxScore) * 100}%`, background: cat.color }} />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Improvement Tips */}
                        <div className="card" style={{ padding: '24px', marginBottom: '24px' }}>
                            <h3 style={{ fontWeight: '700', fontSize: '15px', marginBottom: '16px' }}>🚀 How to Improve Your Score</h3>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                {categories.filter(c => c.score / c.maxScore < 0.8).map(cat => (
                                    <div key={cat.key} style={{ background: `rgba(${cat.color === '#10b981' ? '16,185,129' : '102,126,234'},0.06)`, border: `1px solid ${cat.color}30`, borderRadius: '12px', padding: '14px' }}>
                                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px' }}>
                                            <span style={{ fontSize: '18px' }}>{cat.emoji}</span>
                                            <span style={{ fontSize: '13px', fontWeight: '700', color: cat.color }}>{cat.label}</span>
                                            <span style={{ marginLeft: 'auto', fontSize: '12px', fontWeight: '700', color: cat.color }}>+{cat.maxScore - cat.score} pts</span>
                                        </div>
                                        <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>{cat.tip}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Premium Upgrade */}
                        {!premium && (
                            <div style={{ background: 'linear-gradient(135deg, rgba(139,92,246,0.12), rgba(59,130,246,0.12))', border: '1px solid rgba(139,92,246,0.3)', borderRadius: '16px', padding: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                                        <Crown size={18} color="#a78bfa" />
                                        <span style={{ fontWeight: '700', fontSize: '15px', color: '#a78bfa' }}>Unlock Advanced Score Optimization</span>
                                    </div>
                                    <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Premium users get personalized AI roadmap to reach 850+ score and unlock elite wealth status.</p>
                                </div>
                                <Link href="/billing" style={{ textDecoration: 'none' }}>
                                    <button className="btn-primary"><Crown size={14} /> Go Premium</button>
                                </Link>
                            </div>
                        )}

                        {/* Milestones */}
                        <div className="card" style={{ padding: '24px', marginTop: '24px' }}>
                            <h3 style={{ fontWeight: '700', fontSize: '15px', marginBottom: '16px' }}>🏆 Score Milestones</h3>
                            <div style={{ display: 'flex', gap: '0' }}>
                                {[
                                    { score: 300, label: 'Starter' }, { score: 400, label: 'Fair' }, { score: 550, label: 'Good' },
                                    { score: 700, label: 'Excellent' }, { score: 850, label: 'Elite' }, { score: 1000, label: 'Legendary' },
                                ].map((m, i, arr) => {
                                    const achieved = totalScore >= m.score;
                                    const isNext = !achieved && (i === 0 || totalScore >= arr[i - 1].score);
                                    return (
                                        <div key={m.score} style={{ flex: 1, textAlign: 'center' }}>
                                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                                                <div style={{
                                                    width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                    background: achieved ? 'linear-gradient(135deg, #10b981, #34d399)' : isNext ? 'linear-gradient(135deg, #667eea, #764ba2)' : 'var(--border)',
                                                    border: isNext ? '2px solid #8b5cf6' : 'none',
                                                    fontSize: '16px',
                                                }}>
                                                    {achieved ? '✓' : isNext ? '⟳' : <Lock size={14} color="#475569" />}
                                                </div>
                                                <div style={{ fontSize: '11px', fontWeight: '600', color: achieved ? '#10b981' : isNext ? '#a78bfa' : 'var(--text-muted)' }}>{m.label}</div>
                                                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{m.score}</div>
                                            </div>
                                            {i < arr.length - 1 && (
                                                <div style={{ height: '2px', background: achieved ? '#10b981' : 'var(--border)', margin: '-24px 18px 0', position: 'relative', zIndex: -1 }} />
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </>
                )}
            </div>
        </AppLayout>
    );
}
