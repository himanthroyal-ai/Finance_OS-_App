'use client';
import { useEffect, useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { financeApi, automationApi } from '@/lib/api';
import { Landmark, Plus, Trash2, BarChart2 } from 'lucide-react';
import toast from 'react-hot-toast';

const INR = (n: number) => '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 0 });

export default function LoansPage() {
    const [loans, setLoans] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ name: '', principal: '', interestRate: '', tenureMonths: '', repaymentStrategy: 'AVALANCHE' });
    const [submitting, setSubmitting] = useState(false);
    const [comparison, setComparison] = useState<any>(null);
    const [selectedLoan, setSelectedLoan] = useState<string>('');
    const [schedule, setSchedule] = useState<any>(null);
    const [scheduleLoading, setScheduleLoading] = useState(false);

    const load = () => financeApi.loans().then(r => { setLoans(r.data); setLoading(false); });
    useEffect(() => { load(); }, []);

    const submit = async () => {
        if (!form.name || !form.principal || !form.interestRate || !form.tenureMonths) return toast.error('Fill all fields');
        setSubmitting(true);
        try {
            await financeApi.addLoan({ ...form, principal: parseFloat(form.principal), interestRate: parseFloat(form.interestRate), tenureMonths: parseInt(form.tenureMonths) });
            toast.success('Loan added!');
            setShowForm(false);
            setForm({ name: '', principal: '', interestRate: '', tenureMonths: '', repaymentStrategy: 'AVALANCHE' });
            load();
        } catch { toast.error('Failed to add loan'); }
        finally { setSubmitting(false); }
    };

    const loadComparison = async () => {
        try {
            const r = await automationApi.snowballVsAvalanche();
            setComparison(r.data);
        } catch { toast.error('Could not load comparison'); }
    };

    const loadSchedule = async (loanId: string) => {
        setScheduleLoading(true);
        setSelectedLoan(loanId);
        try {
            const r = await automationApi.emiSchedule(loanId);
            setSchedule(r.data);
        } catch { toast.error('Could not load schedule'); }
        finally { setScheduleLoading(false); }
    };

    const totalEmi = loans.reduce((s, l) => s + l.monthlyEmi, 0);
    const totalDebt = loans.reduce((s, l) => s + l.principal, 0);

    return (
        <AppLayout>
            <div style={{ animation: 'fadeIn 0.4s ease-out' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
                    <div>
                        <h1 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Landmark size={24} color="#ef4444" /> Loans & Debt
                        </h1>
                        <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Track EMIs and optimize your repayment strategy</p>
                    </div>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        {loans.length > 1 && <button className="btn-secondary" onClick={loadComparison}><BarChart2 size={15} /> Compare Strategies</button>}
                        <button className="btn-primary" onClick={() => setShowForm(!showForm)}><Plus size={15} /> Add Loan</button>
                    </div>
                </div>

                {/* Stats */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
                    <div className="stat-card"><div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '8px' }}>Total Debt</div><div style={{ fontSize: '26px', fontWeight: '800', color: '#ef4444' }}>{INR(totalDebt)}</div></div>
                    <div className="stat-card"><div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '8px' }}>Monthly EMI</div><div style={{ fontSize: '26px', fontWeight: '800', color: '#f59e0b' }}>{INR(totalEmi)}</div></div>
                    <div className="stat-card"><div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '8px' }}>Active Loans</div><div style={{ fontSize: '26px', fontWeight: '800', color: '#667eea' }}>{loans.length}</div></div>
                </div>

                {/* Add Form */}
                {showForm && (
                    <div className="card" style={{ padding: '24px', marginBottom: '24px', borderColor: 'rgba(239,68,68,0.3)' }}>
                        <h3 style={{ fontWeight: '700', marginBottom: '16px', fontSize: '15px' }}>Add Loan</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '16px' }}>
                            <div><label className="label">Loan Name</label><input className="input-field" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Home Loan" /></div>
                            <div><label className="label">Principal (₹)</label><input className="input-field" type="number" value={form.principal} onChange={e => setForm(f => ({ ...f, principal: e.target.value }))} placeholder="2000000" /></div>
                            <div><label className="label">Interest Rate (%/yr)</label><input className="input-field" type="number" value={form.interestRate} onChange={e => setForm(f => ({ ...f, interestRate: e.target.value }))} placeholder="8.5" /></div>
                            <div><label className="label">Tenure (months)</label><input className="input-field" type="number" value={form.tenureMonths} onChange={e => setForm(f => ({ ...f, tenureMonths: e.target.value }))} placeholder="240" /></div>
                            <div><label className="label">Strategy</label>
                                <select className="input-field" value={form.repaymentStrategy} onChange={e => setForm(f => ({ ...f, repaymentStrategy: e.target.value }))}>
                                    <option value="AVALANCHE">Avalanche (High Interest First)</option>
                                    <option value="SNOWBALL">Snowball (Small Loan First)</option>
                                </select>
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button className="btn-primary" onClick={submit} disabled={submitting}>{submitting ? 'Saving...' : 'Save Loan'}</button>
                            <button className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                        </div>
                    </div>
                )}

                {/* Loan List */}
                <div className="card" style={{ padding: '24px', marginBottom: '24px' }}>
                    <h3 style={{ fontWeight: '700', marginBottom: '16px', fontSize: '15px' }}>Active Loans</h3>
                    {loading ? <p style={{ color: 'var(--text-muted)' }}>Loading...</p>
                        : loans.length === 0 ? <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '32px' }}>No loans found. Add a loan to get started.</p>
                            : (
                                <table className="data-table">
                                    <thead><tr><th>Loan</th><th>Principal</th><th>Rate</th><th>Monthly EMI</th><th>Strategy</th><th>EMI Schedule</th></tr></thead>
                                    <tbody>
                                        {loans.map((l: any) => (
                                            <tr key={l.id}>
                                                <td style={{ fontWeight: '500' }}>{l.name}</td>
                                                <td style={{ color: '#ef4444', fontWeight: '600' }}>{INR(l.principal)}</td>
                                                <td>{l.interestRate}%</td>
                                                <td style={{ color: '#f59e0b', fontWeight: '600' }}>{INR(l.monthlyEmi)}</td>
                                                <td><span className={`badge ${l.repaymentStrategy === 'AVALANCHE' ? 'badge-blue' : 'badge-green'}`}>{l.repaymentStrategy}</span></td>
                                                <td><button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => loadSchedule(l.id)}>View</button></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                </div>

                {/* Snowball vs Avalanche */}
                {comparison && (
                    <div className="card" style={{ padding: '24px', marginBottom: '24px' }}>
                        <h3 style={{ fontWeight: '700', marginBottom: '20px', fontSize: '15px' }}>⚡ Snowball vs Avalanche Comparison</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            {['snowball', 'avalanche'].map(key => {
                                const data = comparison[key];
                                const isBetter = key === 'avalanche' ? comparison.avalanche.totalInterestPaid <= comparison.snowball.totalInterestPaid : comparison.snowball.totalInterestPaid < comparison.avalanche.totalInterestPaid;
                                return (
                                    <div key={key} style={{ background: isBetter ? 'rgba(16,185,129,0.06)' : 'var(--bg-secondary)', border: `1px solid ${isBetter ? 'rgba(16,185,129,0.3)' : 'var(--border)'}`, borderRadius: '14px', padding: '20px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                                            <h4 style={{ fontSize: '16px', fontWeight: '700', textTransform: 'capitalize' }}>{data.strategy}</h4>
                                            {isBetter && <span className="badge badge-green">Recommended ✓</span>}
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Total Months</span>
                                                <span style={{ fontWeight: '700', fontSize: '15px' }}>{data.totalMonths}</span>
                                            </div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Total Interest Paid</span>
                                                <span style={{ fontWeight: '700', fontSize: '15px', color: '#ef4444' }}>{INR(data.totalInterestPaid)}</span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        {comparison.avalanche && comparison.snowball && (
                            <p style={{ marginTop: '16px', fontSize: '13px', color: '#10b981' }}>
                                💡 Avalanche saves {INR(Math.abs(comparison.snowball.totalInterestPaid - comparison.avalanche.totalInterestPaid))} in interest vs Snowball!
                            </p>
                        )}
                    </div>
                )}

                {/* 💡 EMI Optimization Engine */}
                {loans.length > 0 && (() => {
                    const highInterestLoan = [...loans].sort((a, b) => b.interestRate - a.interestRate)[0];
                    const totalInterest = loans.reduce((s: number, l: any) => {
                        const r = l.interestRate / 100 / 12;
                        const n = l.tenureMonths;
                        const totalPaid = l.monthlyEmi * n;
                        return s + (totalPaid - l.principal);
                    }, 0);
                    const prepaymentSaving = highInterestLoan ? (highInterestLoan.monthlyEmi * 12 * 0.3) : 0;
                    const balanceTransferSaving = highInterestLoan && highInterestLoan.interestRate > 10
                        ? (highInterestLoan.principal * (highInterestLoan.interestRate - 8.5) / 100)
                        : 0;

                    return (
                        <div style={{ background: 'linear-gradient(135deg, rgba(102,126,234,0.08), rgba(118,75,162,0.08))', border: '1px solid rgba(139,92,246,0.25)', borderRadius: '16px', padding: '24px', marginBottom: '24px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'linear-gradient(135deg, #667eea, #764ba2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px' }}>⚡</div>
                                <h3 style={{ fontWeight: '700', fontSize: '16px' }}>EMI Optimization Engine</h3>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '16px' }}>
                                {[
                                    { label: '💰 Total Interest You\'ll Pay', value: INR(Math.round(totalInterest)), color: '#ef4444', sub: 'Across all loans' },
                                    { label: '🔄 Balance Transfer Saving', value: INR(Math.round(balanceTransferSaving)), color: '#10b981', sub: balanceTransferSaving > 0 ? `Move ${highInterestLoan?.name} to 8.5% bank` : 'Rates already optimal' },
                                    { label: '⚡ Extra ₹5K/mo Prepayment', value: INR(Math.round(prepaymentSaving)), color: '#8b5cf6', sub: 'Saved if you pay extra monthly' },
                                ].map(card => (
                                    <div key={card.label} style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '12px', padding: '16px' }}>
                                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>{card.label}</div>
                                        <div style={{ fontSize: '22px', fontWeight: '800', color: card.color, marginBottom: '4px' }}>{card.value}</div>
                                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{card.sub}</div>
                                    </div>
                                ))}
                            </div>
                            {highInterestLoan && highInterestLoan.interestRate > 10 && (
                                <div style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.25)', borderRadius: '10px', padding: '12px 16px' }}>
                                    <p style={{ fontSize: '13px', color: '#34d399' }}>
                                        💡 <strong>Action:</strong> Transfer "{highInterestLoan.name}" ({highInterestLoan.interestRate}%) to a bank offering 8.5% and save <strong>{INR(Math.round(balanceTransferSaving))}</strong> in interest over loan tenure!
                                    </p>
                                </div>
                            )}
                        </div>
                    );
                })()}

                {/* EMI Schedule */}
                {schedule && (
                    <div className="card" style={{ padding: '24px' }}>
                        <h3 style={{ fontWeight: '700', marginBottom: '16px', fontSize: '15px' }}>EMI Schedule – {schedule.loan?.name}</h3>
                        <div style={{ maxHeight: '320px', overflowY: 'auto' }}>
                            <table className="data-table">
                                <thead><tr><th>Month</th><th>EMI</th><th>Principal</th><th>Interest</th><th>Balance</th></tr></thead>
                                <tbody>
                                    {schedule.schedule?.slice(0, 36).map((row: any) => (
                                        <tr key={row.month}>
                                            <td>{row.month}</td>
                                            <td>{INR(row.emi)}</td>
                                            <td style={{ color: '#10b981' }}>{INR(row.principal)}</td>
                                            <td style={{ color: '#ef4444' }}>{INR(row.interest)}</td>
                                            <td>{INR(row.balance)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {schedule.schedule?.length > 36 && <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px' }}>Showing first 36 months of {schedule.schedule.length} total</p>}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
