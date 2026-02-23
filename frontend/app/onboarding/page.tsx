'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { financeApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import toast from 'react-hot-toast';
import { CheckCircle, ChevronRight, ChevronLeft, Plus, Trash2 } from 'lucide-react';

type RiskLevel = 'CONSERVATIVE' | 'MODERATE' | 'AGGRESSIVE';

interface IncomeItem { source: string; amount: string; frequency: string; }
interface ExpenseItem { category: string; amount: string; }
interface LoanItem { name: string; principal: string; interestRate: string; tenureMonths: string; }
interface GoalItem { name: string; targetAmount: string; targetDate: string; category: string; }
interface InvestmentItem { type: string; name: string; amount: string; returnRate: string; }

const STEPS = ['Risk Profile', 'Income', 'Expenses', 'Loans', 'Goals', 'Investments'];

const riskOptions = [
    { value: 'CONSERVATIVE', label: 'Conservative', emoji: '🛡️', desc: 'Prefer safety. FDs, bonds, PPF. Lower returns, less risk.', color: '#10b981' },
    { value: 'MODERATE', label: 'Moderate', emoji: '⚖️', desc: 'Balanced approach. Mix of equity and debt funds.', color: '#f59e0b' },
    { value: 'AGGRESSIVE', label: 'Aggressive', emoji: '🚀', desc: 'Maximum growth. Mostly equity, stocks, crypto.', color: '#ef4444' },
];

const expenseCategories = ['Rent', 'Food', 'Transport', 'Entertainment', 'Healthcare', 'Education', 'Shopping', 'Utilities', 'Insurance', 'Other'];
const investmentTypes = ['MUTUAL_FUND', 'STOCKS', 'FD', 'GOLD', 'PPF', 'NPS', 'CRYPTO', 'REAL_ESTATE', 'OTHER'];

export default function OnboardingPage() {
    const router = useRouter();
    const { refetch } = useAuth();
    const [step, setStep] = useState(0);
    const [loading, setLoading] = useState(false);
    const [done, setDone] = useState(false);
    const [score, setScore] = useState(0);

    const [riskProfile, setRiskProfile] = useState<RiskLevel>('MODERATE');
    const [incomeList, setIncomeList] = useState<IncomeItem[]>([{ source: 'Salary', amount: '', frequency: 'MONTHLY' }]);
    const [expenseList, setExpenseList] = useState<ExpenseItem[]>([{ category: 'Rent', amount: '' }]);
    const [loanList, setLoanList] = useState<LoanItem[]>([]);
    const [goalList, setGoalList] = useState<GoalItem[]>([]);
    const [investList, setInvestList] = useState<InvestmentItem[]>([]);

    const addItem = (setter: Function, item: any) => setter((p: any[]) => [...p, item]);
    const removeItem = (setter: Function, idx: number) => setter((p: any[]) => p.filter((_: any, i: number) => i !== idx));
    const updateItem = (setter: Function, idx: number, key: string, val: string) =>
        setter((p: any[]) => p.map((item, i) => i === idx ? { ...item, [key]: val } : item));

    const handleSubmit = async () => {
        setLoading(true);
        try {
            const parseNum = (v: string) => parseFloat(v) || 0;
            const res = await financeApi.onboarding({
                riskProfile,
                income: incomeList.filter(i => i.amount).map(i => ({ ...i, amount: parseNum(i.amount) })),
                expenses: expenseList.filter(e => e.amount).map(e => ({ ...e, amount: parseNum(e.amount) })),
                loans: loanList.filter(l => l.principal).map(l => ({ ...l, principal: parseNum(l.principal), interestRate: parseNum(l.interestRate), tenureMonths: parseInt(l.tenureMonths) || 12 })),
                goals: goalList.filter(g => g.targetAmount).map(g => ({ ...g, targetAmount: parseNum(g.targetAmount) })),
                investments: investList.filter(i => i.amount).map(i => ({ ...i, amount: parseNum(i.amount), returnRate: parseNum(i.returnRate) })),
            });
            setScore(res.data.financialScore);
            await refetch();
            setDone(true);
        } catch (err: any) {
            toast.error(err?.response?.data?.error || 'Onboarding failed');
        } finally {
            setLoading(false);
        }
    };

    if (done) {
        const scoreColor = score >= 750 ? '#10b981' : score >= 600 ? '#f59e0b' : '#ef4444';
        const scoreLabel = score >= 750 ? 'Excellent! 🎉' : score >= 600 ? 'Good 👍' : 'Needs Work 💪';
        return (
            <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)', padding: '40px 20px' }}>
                <div style={{ textAlign: 'center', maxWidth: '480px', animation: 'fadeIn 0.6s ease-out' }}>
                    <div style={{ fontSize: '64px', marginBottom: '24px' }}>🎊</div>
                    <h1 style={{ fontSize: '32px', fontWeight: '800', marginBottom: '12px' }}>
                        <span className="gradient-text">Setup Complete!</span>
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '32px', fontSize: '16px' }}>
                        Your financial profile has been set up. Here&apos;s your starting score:
                    </p>
                    <div style={{
                        background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '20px',
                        padding: '32px', marginBottom: '32px',
                    }}>
                        <div style={{ fontSize: '72px', fontWeight: '900', color: scoreColor, marginBottom: '8px' }}>{score}</div>
                        <div style={{ fontSize: '20px', fontWeight: '600', color: scoreColor }}>{scoreLabel}</div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '8px' }}>out of 900</div>
                        <div style={{ background: 'var(--bg-secondary)', borderRadius: '99px', height: '8px', margin: '20px 0 8px', overflow: 'hidden' }}>
                            <div style={{ width: `${(score / 900) * 100}%`, height: '100%', background: scoreColor, borderRadius: '99px', transition: 'width 1s ease' }} />
                        </div>
                        <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                            {score >= 750 ? 'Keep it up! You\'re on track to financial freedom.' : score >= 600 ? 'Good foundation. The AI advisor will help optimize further.' : 'Don\'t worry — we\'ll help you improve step by step.'}
                        </p>
                    </div>
                    <button className="btn-primary" onClick={() => router.push('/dashboard')} style={{ fontSize: '16px', padding: '16px 40px' }}>
                        Start Financial OS <ChevronRight size={18} />
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', padding: '40px 20px' }}>
            <div style={{ maxWidth: '640px', margin: '0 auto' }}>
                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                    <h1 style={{ fontSize: '28px', fontWeight: '800', marginBottom: '8px' }}>
                        Set up your <span className="gradient-text">Financial Profile</span>
                    </h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Step {step + 1} of {STEPS.length}</p>
                </div>

                {/* Progress */}
                <div style={{ display: 'flex', gap: '6px', marginBottom: '40px' }}>
                    {STEPS.map((s, i) => (
                        <div key={s} style={{ flex: 1, height: '4px', borderRadius: '99px', background: i <= step ? 'linear-gradient(135deg,#667eea,#764ba2)' : 'var(--border)', transition: 'background 0.3s' }} />
                    ))}
                </div>

                {/* Step Card */}
                <div className="card" style={{ padding: '32px', marginBottom: '24px' }}>
                    <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '24px' }}>{STEPS[step]}</h2>

                    {/* Step 0: Risk Profile */}
                    {step === 0 && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {riskOptions.map(opt => (
                                <button key={opt.value} onClick={() => setRiskProfile(opt.value as RiskLevel)} style={{
                                    background: riskProfile === opt.value ? `rgba(${opt.value === 'CONSERVATIVE' ? '16,185,129' : opt.value === 'MODERATE' ? '245,158,11' : '239,68,68'},0.1)` : 'var(--bg-secondary)',
                                    border: `2px solid ${riskProfile === opt.value ? opt.color : 'var(--border)'}`,
                                    borderRadius: '12px', padding: '16px 20px', cursor: 'pointer', textAlign: 'left',
                                    transition: 'all 0.2s',
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <span style={{ fontSize: '28px' }}>{opt.emoji}</span>
                                        <div>
                                            <div style={{ fontWeight: '600', color: riskProfile === opt.value ? opt.color : 'var(--text-primary)', fontSize: '15px' }}>{opt.label}</div>
                                            <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' }}>{opt.desc}</div>
                                        </div>
                                        {riskProfile === opt.value && <CheckCircle size={18} color={opt.color} style={{ marginLeft: 'auto' }} />}
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Step 1: Income */}
                    {step === 1 && (
                        <div>
                            {incomeList.map((item, i) => (
                                <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '10px', marginBottom: '10px', alignItems: 'center' }}>
                                    <div>
                                        <label className="label">Source</label>
                                        <input className="input-field" value={item.source} onChange={e => updateItem(setIncomeList, i, 'source', e.target.value)} placeholder="Salary" />
                                    </div>
                                    <div>
                                        <label className="label">Amount (₹)</label>
                                        <input className="input-field" type="number" value={item.amount} onChange={e => updateItem(setIncomeList, i, 'amount', e.target.value)} placeholder="50000" />
                                    </div>
                                    <div>
                                        <label className="label">Frequency</label>
                                        <select className="input-field" value={item.frequency} onChange={e => updateItem(setIncomeList, i, 'frequency', e.target.value)}>
                                            <option value="MONTHLY">Monthly</option>
                                            <option value="ANNUAL">Annual</option>
                                        </select>
                                    </div>
                                    {incomeList.length > 1 && (
                                        <button onClick={() => removeItem(setIncomeList, i)} style={{ marginTop: '22px', background: 'none', border: 'none', color: 'var(--accent-red)', cursor: 'pointer' }}>
                                            <Trash2 size={16} />
                                        </button>
                                    )}
                                </div>
                            ))}
                            <button className="btn-secondary" onClick={() => addItem(setIncomeList, { source: '', amount: '', frequency: 'MONTHLY' })} style={{ marginTop: '8px' }}>
                                <Plus size={14} /> Add Source
                            </button>
                        </div>
                    )}

                    {/* Step 2: Expenses */}
                    {step === 2 && (
                        <div>
                            {expenseList.map((item, i) => (
                                <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '10px', marginBottom: '10px', alignItems: 'center' }}>
                                    <div>
                                        <label className="label">Category</label>
                                        <select className="input-field" value={item.category} onChange={e => updateItem(setExpenseList, i, 'category', e.target.value)}>
                                            {expenseCategories.map(c => <option key={c}>{c}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="label">Amount (₹/month)</label>
                                        <input className="input-field" type="number" value={item.amount} onChange={e => updateItem(setExpenseList, i, 'amount', e.target.value)} placeholder="15000" />
                                    </div>
                                    {expenseList.length > 1 && (
                                        <button onClick={() => removeItem(setExpenseList, i)} style={{ marginTop: '22px', background: 'none', border: 'none', color: 'var(--accent-red)', cursor: 'pointer' }}>
                                            <Trash2 size={16} />
                                        </button>
                                    )}
                                </div>
                            ))}
                            <button className="btn-secondary" onClick={() => addItem(setExpenseList, { category: 'Food', amount: '' })} style={{ marginTop: '8px' }}>
                                <Plus size={14} /> Add Expense
                            </button>
                        </div>
                    )}

                    {/* Step 3: Loans */}
                    {step === 3 && (
                        <div>
                            <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '16px' }}>Optional — skip if you have no loans.</p>
                            {loanList.map((item, i) => (
                                <div key={i} className="card" style={{ padding: '16px', marginBottom: '12px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                                        <span style={{ fontWeight: '600', fontSize: '14px', color: 'var(--text-secondary)' }}>Loan {i + 1}</span>
                                        <button onClick={() => removeItem(setLoanList, i)} style={{ background: 'none', border: 'none', color: 'var(--accent-red)', cursor: 'pointer' }}><Trash2 size={14} /></button>
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                        <div><label className="label">Name</label><input className="input-field" value={item.name} onChange={e => updateItem(setLoanList, i, 'name', e.target.value)} placeholder="Home Loan" /></div>
                                        <div><label className="label">Principal (₹)</label><input className="input-field" type="number" value={item.principal} onChange={e => updateItem(setLoanList, i, 'principal', e.target.value)} placeholder="2000000" /></div>
                                        <div><label className="label">Interest Rate (%/yr)</label><input className="input-field" type="number" value={item.interestRate} onChange={e => updateItem(setLoanList, i, 'interestRate', e.target.value)} placeholder="8.5" /></div>
                                        <div><label className="label">Tenure (months)</label><input className="input-field" type="number" value={item.tenureMonths} onChange={e => updateItem(setLoanList, i, 'tenureMonths', e.target.value)} placeholder="240" /></div>
                                    </div>
                                </div>
                            ))}
                            <button className="btn-secondary" onClick={() => addItem(setLoanList, { name: '', principal: '', interestRate: '', tenureMonths: '' })}>
                                <Plus size={14} /> Add Loan
                            </button>
                        </div>
                    )}

                    {/* Step 4: Goals */}
                    {step === 4 && (
                        <div>
                            <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '16px' }}>Optional — what financial goals do you have?</p>
                            {goalList.map((item, i) => (
                                <div key={i} className="card" style={{ padding: '16px', marginBottom: '12px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                                        <span style={{ fontWeight: '600', fontSize: '14px', color: 'var(--text-secondary)' }}>Goal {i + 1}</span>
                                        <button onClick={() => removeItem(setGoalList, i)} style={{ background: 'none', border: 'none', color: 'var(--accent-red)', cursor: 'pointer' }}><Trash2 size={14} /></button>
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                        <div><label className="label">Goal Name</label><input className="input-field" value={item.name} onChange={e => updateItem(setGoalList, i, 'name', e.target.value)} placeholder="Emergency Fund" /></div>
                                        <div><label className="label">Target Amount (₹)</label><input className="input-field" type="number" value={item.targetAmount} onChange={e => updateItem(setGoalList, i, 'targetAmount', e.target.value)} placeholder="300000" /></div>
                                        <div><label className="label">Target Date</label><input className="input-field" type="date" value={item.targetDate} onChange={e => updateItem(setGoalList, i, 'targetDate', e.target.value)} /></div>
                                        <div><label className="label">Category</label>
                                            <select className="input-field" value={item.category} onChange={e => updateItem(setGoalList, i, 'category', e.target.value)}>
                                                {['SAVINGS', 'VACATION', 'CAR', 'HOME', 'EDUCATION', 'RETIREMENT', 'OTHER'].map(c => <option key={c}>{c}</option>)}
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            <button className="btn-secondary" onClick={() => addItem(setGoalList, { name: '', targetAmount: '', targetDate: '', category: 'SAVINGS' })}>
                                <Plus size={14} /> Add Goal
                            </button>
                        </div>
                    )}

                    {/* Step 5: Investments */}
                    {step === 5 && (
                        <div>
                            <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '16px' }}>Optional — add your current investments.</p>
                            {investList.map((item, i) => (
                                <div key={i} className="card" style={{ padding: '16px', marginBottom: '12px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                                        <span style={{ fontWeight: '600', fontSize: '14px', color: 'var(--text-secondary)' }}>Investment {i + 1}</span>
                                        <button onClick={() => removeItem(setInvestList, i)} style={{ background: 'none', border: 'none', color: 'var(--accent-red)', cursor: 'pointer' }}><Trash2 size={14} /></button>
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                        <div><label className="label">Type</label>
                                            <select className="input-field" value={item.type} onChange={e => updateItem(setInvestList, i, 'type', e.target.value)}>
                                                {investmentTypes.map(t => <option key={t}>{t}</option>)}
                                            </select>
                                        </div>
                                        <div><label className="label">Name</label><input className="input-field" value={item.name} onChange={e => updateItem(setInvestList, i, 'name', e.target.value)} placeholder="Nifty 50 Fund" /></div>
                                        <div><label className="label">Invested Amount (₹)</label><input className="input-field" type="number" value={item.amount} onChange={e => updateItem(setInvestList, i, 'amount', e.target.value)} placeholder="50000" /></div>
                                        <div><label className="label">Expected Return (%/yr)</label><input className="input-field" type="number" value={item.returnRate} onChange={e => updateItem(setInvestList, i, 'returnRate', e.target.value)} placeholder="12" /></div>
                                    </div>
                                </div>
                            ))}
                            <button className="btn-secondary" onClick={() => addItem(setInvestList, { type: 'MUTUAL_FUND', name: '', amount: '', returnRate: '12' })}>
                                <Plus size={14} /> Add Investment
                            </button>
                        </div>
                    )}
                </div>

                {/* Navigation */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <button className="btn-secondary" onClick={() => setStep(s => s - 1)} disabled={step === 0} style={{ opacity: step === 0 ? 0.3 : 1 }}>
                        <ChevronLeft size={16} /> Back
                    </button>
                    {step < STEPS.length - 1 ? (
                        <button className="btn-primary" onClick={() => setStep(s => s + 1)}>
                            Next <ChevronRight size={16} />
                        </button>
                    ) : (
                        <button className="btn-primary" onClick={handleSubmit} disabled={loading}>
                            {loading ? 'Calculating...' : '🚀 Complete Setup'}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
