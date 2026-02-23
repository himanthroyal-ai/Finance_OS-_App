'use client';
import { useEffect, useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { financeApi, automationApi } from '@/lib/api';
import {
    AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer
} from 'recharts';
import { TrendingUp, Plus, Trash2, Calculator } from 'lucide-react';
import toast from 'react-hot-toast';

const INR = (n: number) => '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 0 });
const TYPE_COLORS: Record<string, string> = {
    MUTUAL_FUND: '#667eea', STOCKS: '#10b981', FD: '#f59e0b',
    GOLD: '#fbbf24', PPF: '#06b6d4', NPS: '#8b5cf6',
    CRYPTO: '#ef4444', REAL_ESTATE: '#64748b', OTHER: '#94a3b8',
};

export default function InvestmentsPage() {
    const [investments, setInvestments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ type: 'MUTUAL_FUND', name: '', amount: '', returnRate: '12' });
    const [submitting, setSubmitting] = useState(false);

    // SIP Calculator
    const [sip, setSip] = useState({ monthlyAmount: '', rate: '12', years: '10' });
    const [sipResult, setSipResult] = useState<any>(null);
    const [sipLoading, setSipLoading] = useState(false);

    const load = () => financeApi.investments().then(r => { setInvestments(r.data); setLoading(false); });
    useEffect(() => { load(); }, []);

    const submit = async () => {
        if (!form.name || !form.amount) return toast.error('Fill all fields');
        setSubmitting(true);
        try {
            await financeApi.addInvestment({ ...form, amount: parseFloat(form.amount), returnRate: parseFloat(form.returnRate) });
            toast.success('Investment added!');
            setShowForm(false);
            setForm({ type: 'MUTUAL_FUND', name: '', amount: '', returnRate: '12' });
            load();
        } catch { toast.error('Failed to add investment'); }
        finally { setSubmitting(false); }
    };

    const calcSip = async () => {
        if (!sip.monthlyAmount) return toast.error('Enter monthly amount');
        setSipLoading(true);
        try {
            const r = await automationApi.sipCalculator({ monthlyAmount: parseFloat(sip.monthlyAmount), rate: parseFloat(sip.rate), years: parseInt(sip.years) });
            setSipResult(r.data);
        } catch { toast.error('Calculation failed'); }
        finally { setSipLoading(false); }
    };

    // Build projection chart data
    const sipChartData = sipResult ? Array.from({ length: parseInt(sip.years) }, (_, i) => {
        const year = i + 1;
        const n = year * 12;
        const r = parseFloat(sip.rate) / 100 / 12;
        const fv = parseFloat(sip.monthlyAmount) * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
        const invested = parseFloat(sip.monthlyAmount) * n;
        return { year: `Y${year}`, value: Math.round(fv), invested: Math.round(invested) };
    }) : [];

    const totalInvested = investments.reduce((s: number, i: any) => s + i.amount, 0);
    const byType = investments.reduce((acc: any, i: any) => { acc[i.type] = (acc[i.type] || 0) + i.amount; return acc; }, {});

    return (
        <AppLayout>
            <div style={{ animation: 'fadeIn 0.4s ease-out' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
                    <div>
                        <h1 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <TrendingUp size={24} color="#10b981" /> Investments
                        </h1>
                        <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Track portfolio & calculate SIP returns</p>
                    </div>
                    <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
                        <Plus size={15} /> Add Investment
                    </button>
                </div>

                {/* Stats */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
                    <div className="stat-card">
                        <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '8px' }}>Total Invested</div>
                        <div style={{ fontSize: '26px', fontWeight: '800', color: '#10b981' }}>{INR(totalInvested)}</div>
                    </div>
                    <div className="stat-card">
                        <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '8px' }}>Instruments</div>
                        <div style={{ fontSize: '26px', fontWeight: '800', color: '#667eea' }}>{investments.length}</div>
                    </div>
                    <div className="stat-card">
                        <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '8px' }}>Asset Types</div>
                        <div style={{ fontSize: '26px', fontWeight: '800', color: '#f59e0b' }}>{Object.keys(byType).length}</div>
                    </div>
                </div>

                {/* Add form */}
                {showForm && (
                    <div className="card" style={{ padding: '24px', marginBottom: '24px', borderColor: 'rgba(102,126,234,0.3)' }}>
                        <h3 style={{ fontWeight: '700', marginBottom: '16px', fontSize: '15px' }}>Add Investment</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                            <div>
                                <label className="label">Type</label>
                                <select className="input-field" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                                    {['MUTUAL_FUND', 'STOCKS', 'FD', 'GOLD', 'PPF', 'NPS', 'CRYPTO', 'REAL_ESTATE', 'OTHER'].map(t => <option key={t}>{t}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="label">Name</label>
                                <input className="input-field" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Nifty 50 Index Fund" />
                            </div>
                            <div>
                                <label className="label">Amount (₹)</label>
                                <input className="input-field" type="number" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} placeholder="50000" />
                            </div>
                            <div>
                                <label className="label">Return Rate (%/yr)</label>
                                <input className="input-field" type="number" value={form.returnRate} onChange={e => setForm(f => ({ ...f, returnRate: e.target.value }))} placeholder="12" />
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button className="btn-primary" onClick={submit} disabled={submitting}>{submitting ? 'Saving...' : 'Save Investment'}</button>
                            <button className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                        </div>
                    </div>
                )}

                {/* Investment List */}
                <div className="card" style={{ padding: '24px', marginBottom: '24px' }}>
                    <h3 style={{ fontWeight: '700', marginBottom: '16px', fontSize: '15px' }}>Portfolio</h3>
                    {loading ? <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Loading...</p>
                        : investments.length === 0 ? <p style={{ color: 'var(--text-muted)', fontSize: '14px', textAlign: 'center', padding: '32px 0' }}>No investments yet. Add your first one!</p>
                            : (
                                <table className="data-table">
                                    <thead><tr><th>Type</th><th>Name</th><th>Amount</th><th>Return Rate</th><th>Projected (10Y)</th></tr></thead>
                                    <tbody>
                                        {investments.map((inv: any) => {
                                            const r = inv.returnRate / 100 / 12;
                                            const projected = inv.amount * Math.pow(1 + inv.returnRate / 100, 10);
                                            return (
                                                <tr key={inv.id}>
                                                    <td>
                                                        <span className="badge" style={{ background: `${TYPE_COLORS[inv.type] || '#64748b'}20`, color: TYPE_COLORS[inv.type] || '#94a3b8', border: `1px solid ${TYPE_COLORS[inv.type] || '#64748b'}40` }}>
                                                            {inv.type.replace('_', ' ')}
                                                        </span>
                                                    </td>
                                                    <td style={{ fontWeight: '500' }}>{inv.name}</td>
                                                    <td style={{ color: '#10b981', fontWeight: '600' }}>{INR(inv.amount)}</td>
                                                    <td>{inv.returnRate}%</td>
                                                    <td style={{ color: '#667eea', fontWeight: '600' }}>{INR(projected)}</td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            )}
                </div>

                {/* SIP Calculator */}
                <div className="card" style={{ padding: '28px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                        <Calculator size={18} color="#667eea" />
                        <h3 style={{ fontWeight: '700', fontSize: '16px' }}>SIP Calculator</h3>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '12px', alignItems: 'flex-end', marginBottom: '24px' }}>
                        <div><label className="label">Monthly Investment (₹)</label><input className="input-field" type="number" value={sip.monthlyAmount} onChange={e => setSip(s => ({ ...s, monthlyAmount: e.target.value }))} placeholder="5000" /></div>
                        <div><label className="label">Expected Return (%/yr)</label><input className="input-field" type="number" value={sip.rate} onChange={e => setSip(s => ({ ...s, rate: e.target.value }))} /></div>
                        <div><label className="label">Time Period (years)</label><input className="input-field" type="number" value={sip.years} onChange={e => setSip(s => ({ ...s, years: e.target.value }))} /></div>
                        <button className="btn-primary" onClick={calcSip} disabled={sipLoading}>{sipLoading ? '...' : 'Calculate'}</button>
                    </div>

                    {sipResult && (
                        <div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '24px' }}>
                                {[
                                    { label: 'Invested', value: INR(sipResult.totalInvested), color: '#94a3b8' },
                                    { label: 'Returns', value: INR(sipResult.totalReturns), color: '#10b981' },
                                    { label: 'Future Value', value: INR(sipResult.futureValue), color: '#667eea' },
                                ].map(({ label, value, color }) => (
                                    <div key={label} style={{ background: 'var(--bg-secondary)', borderRadius: '12px', padding: '16px', textAlign: 'center' }}>
                                        <div style={{ fontSize: '20px', fontWeight: '800', color, marginBottom: '4px' }}>{value}</div>
                                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{label}</div>
                                    </div>
                                ))}
                            </div>
                            <div style={{ marginBottom: '8px' }}>
                                <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '12px' }}>Wealth growth projection</p>
                                <ResponsiveContainer width="100%" height={200}>
                                    <AreaChart data={sipChartData}>
                                        <defs>
                                            <linearGradient id="sipGrad" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#667eea" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#667eea" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#64748b' }} />
                                        <YAxis tick={{ fontSize: 11, fill: '#64748b' }} tickFormatter={v => `₹${(v / 100000).toFixed(0)}L`} />
                                        <Tooltip formatter={(v: any) => INR(v)} contentStyle={{ background: '#1e293b', border: '1px solid #1e2d45', borderRadius: '8px', color: '#f1f5f9' }} />
                                        <Area type="monotone" dataKey="value" name="Future Value" stroke="#667eea" fill="url(#sipGrad)" strokeWidth={2} />
                                        <Area type="monotone" dataKey="invested" name="Invested" stroke="#10b981" fill="none" strokeWidth={2} strokeDasharray="5 5" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                            <p style={{ fontSize: '13px', color: '#10b981' }}>
                                🎉 Your wealth grows by <strong>{sipResult.wealthGainPercent}%</strong> over {sip.years} years!
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
