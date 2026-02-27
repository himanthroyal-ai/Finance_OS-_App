'use client';
import { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { useAuth, isPremium } from '@/contexts/AuthContext';
import { Heart, Home, GraduationCap, Briefcase, Users, Crown, ChevronRight, TrendingDown, Calendar, DollarSign, AlertTriangle } from 'lucide-react';
import Link from 'next/link';

const INR = (n: number) => '₹' + Math.abs(n).toLocaleString('en-IN', { maximumFractionDigits: 0 });

const LIFE_EVENTS = [
    {
        id: 'marriage',
        icon: '💍',
        label: 'Marriage',
        color: '#ec4899',
        bg: 'rgba(236,72,153,0.1)',
        border: 'rgba(236,72,153,0.3)',
        description: 'Plan your wedding finances and joint future',
        avgCost: 1200000,
        timeline: '12-18 months',
    },
    {
        id: 'house',
        icon: '🏡',
        label: 'Buying a House',
        color: '#8b5cf6',
        bg: 'rgba(139,92,246,0.1)',
        border: 'rgba(139,92,246,0.3)',
        description: 'Down payment, home loan, registration costs',
        avgCost: 5000000,
        timeline: '3-5 years',
    },
    {
        id: 'parents',
        icon: '👨‍👩‍',
        label: 'Parents Healthcare',
        color: '#f59e0b',
        bg: 'rgba(245,158,11,0.1)',
        border: 'rgba(245,158,11,0.3)',
        description: 'Medical expenses, insurance, elder care planning',
        avgCost: 800000,
        timeline: '1-10 years',
    },
    {
        id: 'child',
        icon: '🎓',
        label: 'Child Education',
        color: '#10b981',
        bg: 'rgba(16,185,129,0.1)',
        border: 'rgba(16,185,129,0.3)',
        description: 'School fees, college education corpus',
        avgCost: 3000000,
        timeline: '5-20 years',
    },
    {
        id: 'career-break',
        icon: '🌴',
        label: 'Career Break',
        color: '#06b6d4',
        bg: 'rgba(6,182,212,0.1)',
        border: 'rgba(6,182,212,0.3)',
        description: 'Sabbatical, startup, relocation, upskilling',
        avgCost: 600000,
        timeline: '6-18 months',
    },
    {
        id: 'retirement',
        icon: '🌅',
        label: 'Early Retirement',
        color: '#667eea',
        bg: 'rgba(102,126,234,0.1)',
        border: 'rgba(102,126,234,0.3)',
        description: 'FIRE planning, passive income, retirement corpus',
        avgCost: 30000000,
        timeline: '10-25 years',
    },
];

interface Plan {
    event: typeof LIFE_EVENTS[0];
    monthlyIncome: number;
    yearsAway: number;
    monthlySavingsNeeded: number;
    totalWithInflation: number;
    cashFlowImpact: string;
    steps: string[];
    risks: string[];
}

function generatePlan(event: typeof LIFE_EVENTS[0], income: number, years: number): Plan {
    const inflation = 1.06;
    const inflated = event.avgCost * Math.pow(inflation, years);
    const monthly = inflated / (years * 12);
    const ratio = income > 0 ? (monthly / income) * 100 : 0;

    const stepMap: Record<string, string[]> = {
        marriage: [`Open a dedicated marriage savings account`, `Start SIP of ${INR(monthly)} in liquid/debt funds`, `Get term insurance before marriage (₹1Cr policy = ₹700/month)`, `Discuss joint finances and financial goals with partner`, `Book vendors 12 months in advance for 20-30% savings`],
        house: [`Target 20% down payment = ${INR(inflated * 0.2)}`, `Maintain CIBIL score above 750 for best home loan rates`, `Save ${INR(monthly)}/month in monthly income plan or RD`, `Research PMAY subsidy (save up to ₹2.67L on home loans)`, `Factor in registration (5-8%), interior (₹5-15L) in total budget`],
        parents: [`Get senior citizen health insurance ₹10L cover = ~₹25,000/year`, `Start ${INR(monthly)}/month in health emergency corpus`, `Review existing policies – look for family floater plans`, `Set aside 2 months expenses as medical buffer`, `Explore Ayushman Bharat eligibility for additional coverage`],
        child: [`Start Sukanya Samriddhi (for girl child) – 8% guaranteed`, `Begin SIP of ${INR(monthly)} in equity funds today`, `Buy child education insurance plan`, `Factor private school = ₹1-3L/year + college = ₹3-15L/year`, `Consider NPS for child – EEE tax benefit`],
        'career-break': [`Build 12-month emergency fund = ${INR(income * 12)} before break`, `Reduce monthly EMIs to below 20% of income`, `Set up passive income: FD laddering, REITs, dividend stocks`, `Maintain health insurance independently (not employer-based)`, `Upskill 3-6 months before break for higher salary re-entry`],
        retirement: [`Follow FIRE rule: Need 25x annual expenses = ${INR(income * 12 * 25)}`, `Increase SIP by 10% every year automatically`, `Diversify: 60% equity, 30% debt, 10% gold/REITs`, `Max out NPS (extra ₹50,000 deduction under 80CCD(1B))`, `Target passive income to cover 100% expenses by retirement`],
    };

    const riskMap: Record<string, string[]> = {
        marriage: ['Inflation in wedding costs is 15%/year – plan early', 'Joint accounts need legal agreements for protection'],
        house: ['EMI should not exceed 40% of take-home pay', 'Property markets can be illiquid – plan for 5+ year horizon'],
        parents: ['Medical costs inflating at 10-14% annually', 'Inadequate insurance could wipe out 10 years of savings'],
        child: ['Education inflation is 10-12% annually – most underestimated', 'Starting 5 years late doubles the monthly savings needed'],
        'career-break': ['Zero income period is highest financial risk', 'Skills depreciation if break exceeds 18 months'],
        retirement: ['Sequence of returns risk – market crash near retirement is devastating', 'Healthcare costs post-60 can be 3-5x current expenses'],
    };

    return {
        event,
        monthlyIncome: income,
        yearsAway: years,
        monthlySavingsNeeded: Math.round(monthly),
        totalWithInflation: Math.round(inflated),
        cashFlowImpact: `${ratio.toFixed(1)}% of monthly income`,
        steps: stepMap[event.id] || [],
        risks: riskMap[event.id] || [],
    };
}

export default function LifeEventsPage() {
    const { user } = useAuth();
    const premium = isPremium(user);
    const [selected, setSelected] = useState<typeof LIFE_EVENTS[0] | null>(null);
    const [income, setIncome] = useState('60000');
    const [years, setYears] = useState('5');
    const [plan, setPlan] = useState<Plan | null>(null);

    const handleGenerate = () => {
        if (!selected) return;
        const inc = parseFloat(income) || 60000;
        const yrs = parseFloat(years) || 5;
        setPlan(generatePlan(selected, inc, yrs));
    };

    if (!premium) {
        return (
            <AppLayout>
                <div style={{ maxWidth: '600px', margin: '80px auto', textAlign: 'center' }}>
                    <div style={{ width: '80px', height: '80px', margin: '0 auto 24px', borderRadius: '24px', background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Heart size={36} color="#a78bfa" />
                    </div>
                    <h1 style={{ fontSize: '28px', fontWeight: '800', marginBottom: '12px' }}>Life Event Financial Planning</h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '15px', marginBottom: '32px', lineHeight: '1.6' }}>
                        Get a personalized financial survival plan for marriage, buying a house, child education, parents healthcare, or career break.
                    </p>
                    <Link href="/billing" style={{ textDecoration: 'none' }}>
                        <button className="btn-primary" style={{ padding: '14px 32px', fontSize: '16px' }}>
                            <Crown size={16} /> Unlock Life Planning – Premium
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
                        <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'linear-gradient(135deg, #ec4899, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Heart size={20} color="white" />
                        </div>
                        <h1 style={{ fontSize: '26px', fontWeight: '800' }}>🗓️ Life Event Planning</h1>
                        <span className="badge badge-purple">Premium</span>
                    </div>
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Select a life event and get your personalized financial survival plan with exact savings targets.</p>
                </div>

                {!plan ? (
                    <>
                        {/* Event Selection Grid */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
                            {LIFE_EVENTS.map(event => (
                                <div
                                    key={event.id}
                                    onClick={() => setSelected(event)}
                                    className="card"
                                    style={{
                                        padding: '20px', cursor: 'pointer', textAlign: 'center',
                                        border: selected?.id === event.id ? `2px solid ${event.color}` : `1px solid var(--border)`,
                                        background: selected?.id === event.id ? event.bg : 'var(--bg-card)',
                                        transition: 'all 0.2s',
                                    }}
                                >
                                    <div style={{ fontSize: '36px', marginBottom: '10px' }}>{event.icon}</div>
                                    <div style={{ fontWeight: '700', fontSize: '14px', marginBottom: '6px', color: selected?.id === event.id ? event.color : 'var(--text-primary)' }}>{event.label}</div>
                                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px', lineHeight: '1.4' }}>{event.description}</div>
                                    <div style={{ fontSize: '11px', color: event.color, fontWeight: '600' }}>Avg cost: {INR(event.avgCost)}</div>
                                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Timeline: {event.timeline}</div>
                                </div>
                            ))}
                        </div>

                        {selected && (
                            <div className="card" style={{ padding: '24px', background: 'linear-gradient(135deg, rgba(102,126,234,0.06), rgba(118,75,162,0.06))', borderColor: 'rgba(139,92,246,0.2)' }}>
                                <h3 style={{ fontWeight: '700', marginBottom: '16px', fontSize: '15px' }}>⚙️ Configure Your {selected.label} Plan</h3>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                                    <div>
                                        <label className="label">Monthly Take-Home Income</label>
                                        <div style={{ position: 'relative' }}>
                                            <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>₹</span>
                                            <input type="number" className="input-field" value={income} onChange={e => setIncome(e.target.value)} style={{ paddingLeft: '28px' }} />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="label">Years Until This Event</label>
                                        <input type="number" className="input-field" value={years} onChange={e => setYears(e.target.value)} min="1" max="30" />
                                    </div>
                                </div>
                                <button onClick={handleGenerate} className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '14px' }}>
                                    <ChevronRight size={16} /> Generate My Financial Survival Plan
                                </button>
                            </div>
                        )}
                    </>
                ) : (
                    <div>
                        {/* Plan Summary */}
                        <div style={{ background: `linear-gradient(135deg, ${plan.event.bg}, rgba(102,126,234,0.05))`, border: `1px solid ${plan.event.border}`, borderRadius: '20px', padding: '28px', marginBottom: '24px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                                <span style={{ fontSize: '40px' }}>{plan.event.icon}</span>
                                <div>
                                    <h2 style={{ fontSize: '22px', fontWeight: '800' }}>{plan.event.label} Plan</h2>
                                    <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Your personalized financial roadmap</p>
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
                                {[
                                    { label: 'Total Corpus Needed', value: INR(plan.totalWithInflation), sub: 'with 6% inflation', color: plan.event.color },
                                    { label: 'Monthly Savings Target', value: INR(plan.monthlySavingsNeeded), sub: plan.cashFlowImpact + ' of income', color: '#10b981' },
                                    { label: 'Planning Timeline', value: `${plan.yearsAway} Years`, sub: `Start saving immediately`, color: '#f59e0b' },
                                ].map(stat => (
                                    <div key={stat.label} style={{ background: 'rgba(0,0,0,0.3)', borderRadius: '12px', padding: '16px', textAlign: 'center' }}>
                                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '6px' }}>{stat.label}</div>
                                        <div style={{ fontSize: '22px', fontWeight: '800', color: stat.color, marginBottom: '4px' }}>{stat.value}</div>
                                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{stat.sub}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Action Steps */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                            <div className="card" style={{ padding: '20px' }}>
                                <h3 style={{ fontWeight: '700', fontSize: '15px', marginBottom: '16px' }}>✅ Action Plan (Step by Step)</h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    {plan.steps.map((step, i) => (
                                        <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                                            <div style={{ minWidth: '22px', height: '22px', borderRadius: '50%', background: 'linear-gradient(135deg, #667eea, #764ba2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '700', color: 'white', flexShrink: 0 }}>{i + 1}</div>
                                            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>{step}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <div className="card" style={{ padding: '20px', marginBottom: '16px', borderColor: 'rgba(245,158,11,0.3)', background: 'rgba(245,158,11,0.04)' }}>
                                    <h3 style={{ fontWeight: '700', fontSize: '15px', marginBottom: '12px', color: '#fbbf24' }}>⚠️ Key Risks to Watch</h3>
                                    {plan.risks.map((risk, i) => (
                                        <div key={i} style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                                            <AlertTriangle size={14} color="#fbbf24" style={{ flexShrink: 0, marginTop: '2px' }} />
                                            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>{risk}</p>
                                        </div>
                                    ))}
                                </div>
                                <div className="card" style={{ padding: '20px', borderColor: 'rgba(16,185,129,0.3)', background: 'rgba(16,185,129,0.05)' }}>
                                    <h3 style={{ fontWeight: '700', fontSize: '14px', marginBottom: '8px', color: '#34d399' }}>💡 Pro Tip</h3>
                                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                                        Starting today vs. 1 year later: Every year you delay costs you {Math.round(plan.monthlySavingsNeeded * 12).toLocaleString('en-IN')} more in annual savings needed. Time is your biggest asset!
                                    </p>
                                </div>
                            </div>
                        </div>

                        <button onClick={() => setPlan(null)} className="btn-secondary" style={{ fontSize: '13px' }}>
                            ← Plan Another Life Event
                        </button>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
