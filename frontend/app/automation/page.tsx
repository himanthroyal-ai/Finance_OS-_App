'use client';
import { useEffect, useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { automationApi } from '@/lib/api';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Zap, Sliders, TrendingUp, ShieldCheck, Home, DollarSign } from 'lucide-react';
import toast from 'react-hot-toast';

const INR = (n: number) => '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 0 });
const COLORS = ['#667eea', '#10b981', '#f59e0b', '#ef4444', '#06b6d4'];

const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload?.length) return (
        <div style={{ background: '#1e293b', border: '1px solid #1e2d45', borderRadius: '8px', padding: '10px 14px' }}>
            <p style={{ color: '#f1f5f9', fontSize: '13px', fontWeight: '600' }}>{payload[0].name}: {INR(payload[0].value)}</p>
        </div>
    );
    return null;
};

export default function AutomationPage() {
    const [allocation, setAllocation] = useState<any>(null);
    const [simResult, setSimResult] = useState<any>(null);
    const [simIncome, setSimIncome] = useState('');
    const [simRisk, setSimRisk] = useState('MODERATE');
    const [simLoading, setSimLoading] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        automationApi.allocate().then(r => { setAllocation(r.data); setLoading(false); }).catch(() => setLoading(false));
    }, []);

    const runSim = async () => {
        if (!simIncome) return toast.error('Enter monthly income');
        setSimLoading(true);
        try {
            const r = await automationApi.simulate({ monthlyIncome: parseFloat(simIncome), riskProfile: simRisk });
            setSimResult(r.data);
        } catch { toast.error('Simulation failed'); }
        finally { setSimLoading(false); }
    };

    const allocs = allocation?.allocations || {};
    const pieData = Object.entries(allocs).map(([name, value]) => ({ name: name.replace(/([A-Z])/g, ' $1').trim(), value }));

    const allocCards = [
        { key: 'investments', label: 'Investments', icon: <TrendingUp size={18} />, color: '#667eea' },
        { key: 'emergencyFund', label: 'Emergency Fund', icon: <ShieldCheck size={18} />, color: '#10b981' },
        { key: 'insurance', label: 'Insurance', icon: <ShieldCheck size={18} />, color: '#f59e0b' },
        { key: 'debtRepayment', label: 'Debt Repayment', icon: <DollarSign size={18} />, color: '#ef4444' },
        { key: 'lifestyle', label: 'Lifestyle', icon: <Home size={18} />, color: '#06b6d4' },
    ];

    return (
        <AppLayout>
            <div style={{ animation: 'fadeIn 0.4s ease-out' }}>
                <div style={{ marginBottom: '28px' }}>
                    <h1 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Zap size={24} color="#667eea" /> Automation Engine
                    </h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Smart income allocation based on your risk profile</p>
                </div>

                {loading ? <Loader /> : allocation ? (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
                        {/* Allocation Cards */}
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                                <h3 style={{ fontWeight: '700', fontSize: '15px' }}>Monthly Allocation</h3>
                                <span className="badge badge-purple">{allocation.riskProfile}</span>
                            </div>
                            <div style={{ fontSize: '20px', fontWeight: '800', color: '#10b981', marginBottom: '20px' }}>
                                Income: {INR(allocation.monthlyIncome)}
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                {allocCards.map(({ key, label, icon, color }) => (
                                    <div key={key} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '12px', padding: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: `${color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', color }}>{icon}</div>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '2px' }}>{label}</div>
                                            <div style={{ fontSize: '18px', fontWeight: '700', color }}>{INR(allocs[key] || 0)}</div>
                                        </div>
                                        {allocation.percentages?.[key] && (
                                            <span className="badge badge-blue">{allocation.percentages[key]}</span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Pie Chart */}
                        <div className="card" style={{ padding: '24px' }}>
                            <h3 style={{ fontWeight: '700', marginBottom: '20px', fontSize: '15px' }}>Allocation Breakdown</h3>
                            <ResponsiveContainer width="100%" height={280}>
                                <PieChart>
                                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={70} outerRadius={110} paddingAngle={3} dataKey="value">
                                        {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                                    </Pie>
                                    <Tooltip content={<CustomTooltip />} />
                                </PieChart>
                            </ResponsiveContainer>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
                                {allocCards.map(({ key, label, color }, i) => (
                                    <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: COLORS[i] }} />
                                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{label}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                ) : <p style={{ color: 'var(--text-muted)' }}>Add income data to see allocation.</p>}

                {/* Simulation Mode */}
                <div className="card" style={{ padding: '28px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                        <Sliders size={18} color="#667eea" />
                        <h3 style={{ fontWeight: '700', fontSize: '16px' }}>Simulation Mode</h3>
                    </div>
                    <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '20px' }}>
                        Simulate how your allocation would change with a different income or risk profile.
                    </p>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '12px', alignItems: 'flex-end', marginBottom: '20px' }}>
                        <div>
                            <label className="label">Monthly Income (₹)</label>
                            <input className="input-field" type="number" value={simIncome} onChange={e => setSimIncome(e.target.value)} placeholder="e.g. 80000" />
                        </div>
                        <div>
                            <label className="label">Risk Profile</label>
                            <select className="input-field" value={simRisk} onChange={e => setSimRisk(e.target.value)}>
                                <option value="CONSERVATIVE">Conservative 🛡️</option>
                                <option value="MODERATE">Moderate ⚖️</option>
                                <option value="AGGRESSIVE">Aggressive 🚀</option>
                            </select>
                        </div>
                        <button className="btn-primary" onClick={runSim} disabled={simLoading}>
                            {simLoading ? '...' : 'Simulate'}
                        </button>
                    </div>

                    {simResult && (
                        <div style={{ background: 'rgba(102,126,234,0.08)', border: '1px solid rgba(102,126,234,0.2)', borderRadius: '12px', padding: '20px' }}>
                            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                                📊 Results for {INR(simResult.simulatedIncome)}/month ({simResult.riskProfile})
                            </p>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
                                {Object.entries(simResult.allocations).map(([key, val]: any) => (
                                    <div key={key} style={{ background: 'var(--bg-card)', borderRadius: '10px', padding: '14px', textAlign: 'center' }}>
                                        <div style={{ fontSize: '16px', fontWeight: '700', color: '#667eea' }}>{INR(val)}</div>
                                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>{key.replace(/([A-Z])/g, ' $1')}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}

function Loader() {
    return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '200px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '50%', border: '3px solid var(--border)', borderTopColor: '#667eea', animation: 'spin 1s linear infinite' }} />
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
    );
}
