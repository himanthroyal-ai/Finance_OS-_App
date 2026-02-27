'use client';
import { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { useAuth, isPremium } from '@/contexts/AuthContext';
import { MessageCircle, Crown, Bell, CheckCircle, Smartphone, Send, Zap } from 'lucide-react';
import Link from 'next/link';

const DEMO_MESSAGES = [
    { type: 'received', time: '10:02 AM', text: '🎉 Salary Credited: ₹75,000\n\n💰 Money Autopilot activated!\n• Bills & EMI: ₹28,000\n• SIP Investment: ₹15,000 ✅ Invested\n• Emergency Fund: ₹5,000 ✅ Transferred\n• Goal Savings: ₹10,000 ✅ Moved\n• Your spending money: ₹17,000\n\nAll done! Sit back and relax. 🚀' },
    { type: 'received', time: '2:45 PM', text: '⚠️ Dining Budget Alert!\n\nYou\'ve spent ₹3,200 this week on dining.\nBudget limit: ₹4,000/month\nRemaining: ₹800\n\nTip: Cook at home 3x this week to stay on track!' },
    { type: 'sent', time: '2:47 PM', text: 'How much can I spend on clothes this month?' },
    { type: 'received', time: '2:47 PM', text: '👗 Shopping Budget Analysis\n\nAfter your committed expenses:\n• Safe to spend: ₹3,500 on clothes\n• Your goal "Goa Trip" needs ₹2,000 this month\n• Emergency fund at 4/6 months target\n\nGo ahead, but stay under ₹3,500! 😊' },
    { type: 'received', time: '5:15 PM', text: '🎯 Goal Milestone!\n\nHouse Down Payment: 65% complete!\n₹3.25L saved of ₹5L target\n\nAt current savings rate, you\'ll hit the goal in 8 months! 🏡' },
];

export default function WhatsappCopilotPage() {
    const { user } = useAuth();
    const premium = isPremium(user);
    const [phone, setPhone] = useState('');
    const [activated, setActivated] = useState(false);
    const [activeTab, setActiveTab] = useState<'setup' | 'preview'>('setup');

    const NOTIFICATION_TYPES = [
        { emoji: '💰', label: 'Salary Day Autopilot', desc: 'Instant salary allocation summary on credit', enabled: true },
        { emoji: '⚠️', label: 'Budget Overspending Alert', desc: 'Warning when category budget exceeds 80%', enabled: true },
        { emoji: '🎯', label: 'Goal Milestone Alerts', desc: 'Celebrate when you hit 25%, 50%, 75%, 100%', enabled: true },
        { emoji: '📈', label: 'Investment Reminders', desc: 'SIP due date and NAV drop alerts', enabled: true },
        { emoji: '🔴', label: 'EMI Payment Alert', desc: '3-day advance reminder before EMI debit', enabled: false },
        { emoji: '📊', label: 'Weekly Financial Report', desc: 'Sunday 9AM summary of your week', enabled: false },
    ];

    const [notifications, setNotifications] = useState(NOTIFICATION_TYPES);

    if (!premium) {
        return (
            <AppLayout>
                <div style={{ maxWidth: '600px', margin: '80px auto', textAlign: 'center' }}>
                    <div style={{ width: '80px', height: '80px', margin: '0 auto 24px', borderRadius: '24px', background: 'rgba(37,211,102,0.1)', border: '1px solid rgba(37,211,102,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <MessageCircle size={36} color="#25d366" />
                    </div>
                    <h1 style={{ fontSize: '28px', fontWeight: '800', marginBottom: '12px' }}>WhatsApp Financial Copilot</h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '15px', marginBottom: '32px', lineHeight: '1.6' }}>
                        Get your financial assistant on WhatsApp. Salary alerts, spending warnings, goal milestones, and budget advice – all on the app you already use.
                    </p>
                    <Link href="/billing" style={{ textDecoration: 'none' }}>
                        <button className="btn-primary" style={{ padding: '14px 32px', fontSize: '16px' }}>
                            <Crown size={16} /> Unlock WhatsApp Copilot – Premium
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
                        <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'linear-gradient(135deg, #25d366, #128c7e)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <MessageCircle size={20} color="white" />
                        </div>
                        <h1 style={{ fontSize: '26px', fontWeight: '800' }}>📱 WhatsApp Financial Copilot</h1>
                        <span className="badge badge-green">Premium</span>
                    </div>
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Your financial advisor lives on WhatsApp. Get alerts, answers, and money guidance in real-time.</p>
                </div>

                {/* Tab Selector */}
                <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', background: 'var(--bg-secondary)', borderRadius: '12px', padding: '4px' }}>
                    {(['setup', 'preview'] as const).map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            style={{
                                flex: 1, padding: '10px', borderRadius: '10px', border: 'none', cursor: 'pointer', fontWeight: '600', fontSize: '13px',
                                background: activeTab === tab ? 'var(--bg-card)' : 'transparent',
                                color: activeTab === tab ? 'var(--text-primary)' : 'var(--text-muted)',
                                transition: 'all 0.2s',
                            }}
                        >
                            {tab === 'setup' ? '⚙️ Setup' : '👁️ Preview Messages'}
                        </button>
                    ))}
                </div>

                {activeTab === 'setup' && (
                    <div>
                        {/* Phone Setup */}
                        <div className="card" style={{ padding: '24px', marginBottom: '24px' }}>
                            <h3 style={{ fontWeight: '700', fontSize: '15px', marginBottom: '16px' }}>📞 Connect Your WhatsApp</h3>
                            <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
                                <div style={{ flex: 1 }}>
                                    <label className="label">WhatsApp Number (India)</label>
                                    <div style={{ position: 'relative' }}>
                                        <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '14px' }}>+91</span>
                                        <input
                                            type="tel"
                                            className="input-field"
                                            value={phone}
                                            onChange={e => setPhone(e.target.value)}
                                            placeholder="9876543210"
                                            style={{ paddingLeft: '44px' }}
                                            maxLength={10}
                                        />
                                    </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                                    <button
                                        onClick={() => phone.length === 10 && setActivated(true)}
                                        className="btn-primary"
                                        style={{ padding: '12px 20px', opacity: phone.length === 10 ? 1 : 0.5 }}
                                    >
                                        <Send size={14} /> Activate
                                    </button>
                                </div>
                            </div>
                            {activated && (
                                <div style={{ background: 'rgba(37,211,102,0.1)', border: '1px solid rgba(37,211,102,0.3)', borderRadius: '10px', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <CheckCircle size={18} color="#25d366" />
                                    <span style={{ fontSize: '13px', color: '#25d366', fontWeight: '600' }}>WhatsApp Copilot activated for +91 {phone}! Say "Hi" to get started.</span>
                                </div>
                            )}
                        </div>

                        {/* Notification Types */}
                        <div className="card" style={{ padding: '24px' }}>
                            <h3 style={{ fontWeight: '700', fontSize: '15px', marginBottom: '16px' }}>🔔 Alert Preferences</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                                {notifications.map((n, i) => (
                                    <div key={n.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderBottom: i < notifications.length - 1 ? '1px solid var(--border)' : 'none' }}>
                                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                            <span style={{ fontSize: '24px' }}>{n.emoji}</span>
                                            <div>
                                                <div style={{ fontSize: '14px', fontWeight: '600' }}>{n.label}</div>
                                                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{n.desc}</div>
                                            </div>
                                        </div>
                                        <div
                                            onClick={() => setNotifications(prev => prev.map((p, idx) => idx === i ? { ...p, enabled: !p.enabled } : p))}
                                            style={{
                                                width: '44px', height: '24px', borderRadius: '12px', cursor: 'pointer', transition: 'background 0.2s', position: 'relative',
                                                background: n.enabled ? '#25d366' : 'var(--border)',
                                            }}
                                        >
                                            <div style={{
                                                width: '18px', height: '18px', borderRadius: '50%', background: 'white', position: 'absolute', top: '3px',
                                                left: n.enabled ? '23px' : '3px', transition: 'left 0.2s',
                                            }} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'preview' && (
                    <div>
                        {/* Phone Mockup */}
                        <div style={{ display: 'flex', justifyContent: 'center' }}>
                            <div style={{ width: '360px', background: '#111b21', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 25px 60px rgba(0,0,0,0.5)' }}>
                                {/* WhatsApp Header */}
                                <div style={{ background: '#202c33', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, #667eea, #764ba2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>🤖</div>
                                    <div>
                                        <div style={{ fontWeight: '700', fontSize: '15px', color: '#e9edef' }}>Money Autopilot</div>
                                        <div style={{ fontSize: '12px', color: '#8696a0' }}>Online · AI Financial Advisor</div>
                                    </div>
                                </div>

                                {/* Messages */}
                                <div style={{ background: '#0b141a', backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.02) 1px, transparent 0)', backgroundSize: '20px 20px', padding: '16px', minHeight: '460px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    {DEMO_MESSAGES.map((msg, i) => (
                                        <div key={i} style={{ display: 'flex', justifyContent: msg.type === 'sent' ? 'flex-end' : 'flex-start' }}>
                                            <div style={{
                                                maxWidth: '80%', borderRadius: msg.type === 'sent' ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                                                background: msg.type === 'sent' ? '#005c4b' : '#202c33',
                                                padding: '10px 14px',
                                            }}>
                                                <p style={{ fontSize: '13px', color: '#e9edef', lineHeight: '1.5', whiteSpace: 'pre-line' }}>{msg.text}</p>
                                                <div style={{ fontSize: '10px', color: '#8696a0', textAlign: 'right', marginTop: '4px' }}>{msg.time} {msg.type === 'sent' ? '✓✓' : ''}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Input bar */}
                                <div style={{ background: '#202c33', padding: '12px', display: 'flex', gap: '10px', alignItems: 'center' }}>
                                    <div style={{ flex: 1, background: '#2a3942', borderRadius: '20px', padding: '10px 16px', fontSize: '13px', color: '#8696a0' }}>
                                        Type a message...
                                    </div>
                                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#00a884', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                                        <Send size={16} color="white" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px', marginTop: '16px' }}>
                            Preview of actual messages you'll receive on WhatsApp
                        </p>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
