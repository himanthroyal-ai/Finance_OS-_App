'use client';
import { useEffect, useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { adminApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { Users, DollarSign, TrendingUp, Crown, Settings } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const INR = (n: number) => '₹' + n.toLocaleString('en-IN');

export default function AdminPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [stats, setStats] = useState<any>(null);
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!authLoading && user?.role !== 'ADMIN') {
            router.push('/dashboard');
            return;
        }
        if (user?.role === 'ADMIN') {
            Promise.all([adminApi.stats(), adminApi.users()])
                .then(([s, u]) => { setStats(s.data); setUsers(u.data); setLoading(false); })
                .catch(() => setLoading(false));
        }
    }, [user, authLoading]);

    if (authLoading || loading) return (
        <AppLayout>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '400px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', border: '3px solid var(--border)', borderTopColor: '#667eea', animation: 'spin 1s linear infinite' }} />
                <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
            </div>
        </AppLayout>
    );

    const signupChartData = stats?.recentSignups?.map((s: any) => ({
        date: new Date(s.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
        signups: s.count,
    })) || [];

    return (
        <AppLayout>
            <div style={{ animation: 'fadeIn 0.4s ease-out' }}>
                <div style={{ marginBottom: '28px' }}>
                    <h1 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Settings size={24} color="#667eea" /> Admin Panel
                    </h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Platform overview and user management</p>
                </div>

                {/* Stats */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
                    {[
                        { label: 'Total Users', value: stats?.totalUsers || 0, icon: <Users size={18} />, color: '#667eea' },
                        { label: 'Premium Users', value: stats?.premiumUsers || 0, icon: <Crown size={18} />, color: '#a78bfa' },
                        { label: 'Free Users', value: stats?.freeUsers || 0, icon: <Users size={18} />, color: '#94a3b8' },
                        { label: 'Est. MRR', value: INR(stats?.estimatedMonthlyRevenue || 0), icon: <DollarSign size={18} />, color: '#10b981' },
                    ].map(({ label, value, icon, color }) => (
                        <div key={label} className="stat-card">
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                                <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{label}</span>
                                <div style={{ color, opacity: 0.8 }}>{icon}</div>
                            </div>
                            <div style={{ fontSize: typeof value === 'string' ? '22px' : '32px', fontWeight: '800', color }}>{value}</div>
                        </div>
                    ))}
                </div>

                {/* Conversion + Chart */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '16px', marginBottom: '24px' }}>
                    <div className="card" style={{ padding: '24px' }}>
                        <h3 style={{ fontWeight: '700', marginBottom: '20px', fontSize: '15px' }}>Conversion Rate</h3>
                        <div style={{ textAlign: 'center', padding: '24px 0' }}>
                            <div style={{ fontSize: '52px', fontWeight: '900', color: '#10b981', marginBottom: '8px' }}>
                                {stats?.conversionRate || '0%'}
                            </div>
                            <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Free → Premium</p>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '8px' }}>
                            <div style={{ background: 'var(--bg-secondary)', borderRadius: '10px', padding: '12px', textAlign: 'center' }}>
                                <div style={{ fontSize: '20px', fontWeight: '700', color: '#a78bfa' }}>{stats?.premiumUsers}</div>
                                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Premium</div>
                            </div>
                            <div style={{ background: 'var(--bg-secondary)', borderRadius: '10px', padding: '12px', textAlign: 'center' }}>
                                <div style={{ fontSize: '20px', fontWeight: '700', color: '#64748b' }}>{stats?.freeUsers}</div>
                                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Free</div>
                            </div>
                        </div>
                    </div>

                    <div className="card" style={{ padding: '24px' }}>
                        <h3 style={{ fontWeight: '700', marginBottom: '20px', fontSize: '15px' }}>Recent Signups</h3>
                        {signupChartData.length > 0 ? (
                            <ResponsiveContainer width="100%" height={160}>
                                <BarChart data={signupChartData}>
                                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} />
                                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} allowDecimals={false} />
                                    <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #1e2d45', borderRadius: '8px', color: '#f1f5f9' }} />
                                    <Bar dataKey="signups" fill="#667eea" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <p style={{ color: 'var(--text-muted)', fontSize: '14px', textAlign: 'center', padding: '40px 0' }}>No signup data yet</p>
                        )}
                    </div>
                </div>

                {/* Users Table */}
                <div className="card" style={{ padding: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <h3 style={{ fontWeight: '700', fontSize: '15px' }}>Users ({users.length})</h3>
                        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Showing latest 100</span>
                    </div>
                    <div style={{ overflowX: 'auto' }}>
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Name</th><th>Email</th><th>Plan</th><th>Risk</th><th>Score</th><th>Onboarded</th><th>Joined</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((u: any) => (
                                    <tr key={u.id}>
                                        <td style={{ fontWeight: '500' }}>{u.name || '—'}</td>
                                        <td style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>{u.email}</td>
                                        <td>
                                            <span className={`badge ${u.subscription?.plan === 'FREE' ? 'badge-blue' : 'badge-purple'}`} style={{ fontSize: '11px' }}>
                                                {u.subscription?.plan || 'FREE'}
                                            </span>
                                        </td>
                                        <td style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{u.riskProfile}</td>
                                        <td style={{ fontWeight: '600', color: u.financialScore >= 700 ? '#10b981' : u.financialScore >= 500 ? '#f59e0b' : '#ef4444' }}>
                                            {u.financialScore || '—'}
                                        </td>
                                        <td><span className={`badge ${u.onboardingDone ? 'badge-green' : 'badge-orange'}`} style={{ fontSize: '11px' }}>{u.onboardingDone ? 'Yes' : 'No'}</span></td>
                                        <td style={{ color: 'var(--text-muted)', fontSize: '12px' }}>{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
