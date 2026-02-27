'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard, Zap, TrendingUp, CreditCard, Bot, Receipt,
    Crown, LogOut, ChevronRight, Landmark, Settings, Star,
    Shield, Heart, MessageCircle, Scissors, Calendar
} from 'lucide-react';
import { useAuth, isPremium } from '@/contexts/AuthContext';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

const freeItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/score', label: 'Finance Score', icon: Star },
    { href: '/investments', label: 'Investments', icon: TrendingUp },
    { href: '/loans', label: 'Loans & Debt', icon: Landmark },
    { href: '/advisor', label: 'AI Advisor', icon: Bot },
    { href: '/billing', label: 'Billing', icon: Receipt },
];

const premiumItems = [
    { href: '/subscriptions', label: 'Leak Detector', icon: Scissors },
    { href: '/salary-autopilot', label: 'Salary Autopilot', icon: Zap },
    { href: '/alerts', label: 'AI Alerts', icon: Shield },
    { href: '/life-events', label: 'Life Events', icon: Heart },
    { href: '/whatsapp-copilot', label: 'WhatsApp Bot', icon: MessageCircle },
];

const scoreColor = (score: number) => {
    if (score >= 750) return '#10b981';
    if (score >= 550) return '#f59e0b';
    return '#ef4444';
};

export default function Sidebar() {
    const pathname = usePathname();
    const { user, logout } = useAuth();
    const router = useRouter();
    const premium = isPremium(user);

    const handleLogout = async () => {
        await logout();
        toast.success('Logged out successfully');
        router.push('/auth/login');
    };

    const isActive = (href: string) => pathname === href || pathname?.startsWith(href + '/');

    return (
        <aside style={{
            width: '240px',
            minHeight: '100vh',
            background: 'var(--bg-secondary)',
            borderRight: '1px solid var(--border)',
            display: 'flex',
            flexDirection: 'column',
            padding: '20px 12px',
            position: 'fixed',
            top: 0, left: 0, bottom: 0,
            zIndex: 40,
            overflowY: 'auto',
        }}>
            {/* Logo */}
            <div style={{ padding: '8px 12px 20px', borderBottom: '1px solid var(--border)', marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                        width: '36px', height: '36px', borderRadius: '10px',
                        background: 'linear-gradient(135deg, #667eea, #764ba2)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: '0 0 12px rgba(139,92,246,0.4)',
                    }}>
                        <Zap size={18} color="white" />
                    </div>
                    <div>
                        <div style={{ fontWeight: '800', fontSize: '14px', color: 'var(--text-primary)', letterSpacing: '-0.3px' }}>Money Autopilot</div>
                        <div style={{ fontSize: '10px', color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>AI Wealth System</div>
                    </div>
                </div>
            </div>

            {/* Free Nav Links */}
            <nav style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginBottom: '8px' }}>
                {freeItems.map(({ href, label, icon: Icon }) => (
                    <Link key={href} href={href} className={`sidebar-link ${isActive(href) ? 'active' : ''}`}>
                        <Icon size={16} />
                        {label}
                        {isActive(href) && <ChevronRight size={14} style={{ marginLeft: 'auto', opacity: 0.5 }} />}
                    </Link>
                ))}
            </nav>

            {/* Money Autopilot Section */}
            <div style={{ marginBottom: '8px' }}>
                <div style={{ padding: '6px 16px', fontSize: '10px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Crown size={10} color="#a78bfa" /> Money Autopilot
                </div>
                {premiumItems.map(({ href, label, icon: Icon }) => (
                    <Link key={href} href={href} className={`sidebar-link ${isActive(href) ? 'active' : ''}`} style={{ position: 'relative' }}>
                        <Icon size={16} />
                        {label}
                        {!premium && <span style={{ marginLeft: 'auto', fontSize: '9px', background: 'rgba(139,92,246,0.2)', color: '#a78bfa', padding: '1px 5px', borderRadius: '4px', fontWeight: '700' }}>PRO</span>}
                        {premium && isActive(href) && <ChevronRight size={14} style={{ marginLeft: 'auto', opacity: 0.5 }} />}
                    </Link>
                ))}
            </div>

            {/* Admin link */}
            {user?.role === 'ADMIN' && (
                <nav style={{ marginBottom: '8px' }}>
                    <Link href="/admin" className={`sidebar-link ${pathname === '/admin' ? 'active' : ''}`}>
                        <Settings size={16} />
                        Admin Panel
                    </Link>
                </nav>
            )}

            {/* Premium badge */}
            {!premium && (
                <Link href="/billing" style={{ textDecoration: 'none', marginBottom: '12px', marginTop: 'auto' }}>
                    <div style={{
                        background: 'linear-gradient(135deg, rgba(139,92,246,0.15), rgba(59,130,246,0.15))',
                        border: '1px solid rgba(139,92,246,0.3)',
                        borderRadius: '12px', padding: '12px',
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                            <Crown size={14} color="#a78bfa" />
                            <span style={{ fontSize: '12px', fontWeight: '700', color: '#a78bfa' }}>Unlock Money Autopilot</span>
                        </div>
                        <p style={{ fontSize: '11px', color: 'var(--text-muted)', lineHeight: '1.4' }}>
                            Save ₹18K/yr · AI Alerts · Life Planning
                        </p>
                    </div>
                </Link>
            )}

            {/* User + Logout */}
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '16px', marginTop: !premium ? '0' : 'auto' }}>
                {user && (
                    <div style={{ padding: '8px 12px', marginBottom: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                            {user.avatar ? (
                                <img src={user.avatar} alt={user.name} style={{ width: '32px', height: '32px', borderRadius: '50%' }} />
                            ) : (
                                <div style={{
                                    width: '32px', height: '32px', borderRadius: '50%',
                                    background: 'linear-gradient(135deg, #667eea, #764ba2)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: '13px', fontWeight: '700', color: 'white',
                                }}>
                                    {user.name?.charAt(0)?.toUpperCase()}
                                </div>
                            )}
                            <div style={{ flex: 1, overflow: 'hidden' }}>
                                <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</div>
                                {premium && <span className="badge badge-purple" style={{ fontSize: '10px', padding: '2px 6px' }}>Premium</span>}
                            </div>
                        </div>
                        {user.financialScore > 0 && (
                            <div style={{ marginTop: '4px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Finance Score</span>
                                    <span style={{ fontSize: '11px', fontWeight: '700', color: scoreColor(user.financialScore) }}>{user.financialScore}/900</span>
                                </div>
                                <div className="progress-bar" style={{ height: '4px' }}>
                                    <div className="progress-fill" style={{ width: `${(user.financialScore / 900) * 100}%`, background: scoreColor(user.financialScore) }} />
                                </div>
                            </div>
                        )}
                    </div>
                )}
                <button onClick={handleLogout} className="sidebar-link" style={{ color: 'var(--accent-red)' }}>
                    <LogOut size={16} />
                    Logout
                </button>
            </div>
        </aside>
    );
}
