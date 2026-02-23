'use client';
import { useEffect, useRef, useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { aiApi, financeApi } from '@/lib/api';
import { useAuth, isPremium } from '@/contexts/AuthContext';
import { Bot, Send, Crown, Sparkles, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

interface Message { role: 'user' | 'ai'; text: string; isDemo?: boolean; }

const QUICK_PROMPTS = [
    'How can I improve my financial score?',
    'Best way to start SIP investments?',
    'How to reduce my loan burden?',
    'Explain the 50-30-20 budget rule',
    'What is ELSS and how to save tax?',
];

function formatMarkdown(text: string) {
    return text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/\n/g, '<br/>');
}

export default function AdvisorPage() {
    const { user } = useAuth();
    const premium = isPremium(user);
    const [messages, setMessages] = useState<Message[]>([
        { role: 'ai', text: '**Namaste! 🙏 I\'m your AI Financial Advisor.**\n\nI specialize in Indian personal finance — SIPs, PPF, ELSS, EMI optimization, and smart tax-saving strategies.\n\nAsk me anything about your money!' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [summary, setSummary] = useState<any>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        financeApi.summary().then(r => setSummary(r.data)).catch(() => { });
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const send = async (msg?: string) => {
        const text = (msg || input).trim();
        if (!text || loading) return;
        setInput('');
        setMessages(m => [...m, { role: 'user', text }]);
        setLoading(true);
        try {
            const context = summary ? {
                monthlyIncome: summary.monthlyIncome,
                monthlyExpenses: summary.monthlyExpenses,
                financialScore: summary.financialScore,
                riskProfile: summary.riskProfile,
                netWorth: summary.netWorth,
            } : undefined;
            const r = await aiApi.advisor(text, context);
            setMessages(m => [...m, { role: 'ai', text: r.data.response, isDemo: r.data.isDemo }]);
        } catch (err: any) {
            if (err?.response?.status === 403) {
                setMessages(m => [...m, { role: 'ai', text: '🔒 **Premium Feature**\n\nThe AI Advisor is available for Premium subscribers. Upgrade to get personalized financial advice!' }]);
            } else {
                toast.error('AI advisor unavailable');
            }
        } finally { setLoading(false); }
    };

    const clear = () => setMessages([{ role: 'ai', text: '**Namaste! 🙏 I\'m your AI Financial Advisor.**\n\nI specialize in Indian personal finance — SIPs, PPF, ELSS, EMI optimization, and smart tax-saving strategies.\n\nAsk me anything about your money!' }]);

    return (
        <AppLayout>
            <div style={{ animation: 'fadeIn 0.4s ease-out', maxWidth: '780px' }}>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                    <div>
                        <h1 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Bot size={24} color="#667eea" /> AI Financial Advisor
                        </h1>
                        <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Personalized advice for Indian finance — tax, SIPs, EMIs & more</p>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        {!premium && (
                            <Link href="/billing" style={{ textDecoration: 'none' }}>
                                <button className="btn-secondary" style={{ fontSize: '13px', padding: '8px 14px' }}>
                                    <Crown size={14} color="#a78bfa" /> Upgrade
                                </button>
                            </Link>
                        )}
                        <button className="btn-secondary" onClick={clear} style={{ fontSize: '13px', padding: '8px 14px' }}>
                            <RefreshCw size={14} /> Clear
                        </button>
                    </div>
                </div>

                {/* Financial Context Banner */}
                {summary && (
                    <div style={{
                        background: 'rgba(102,126,234,0.07)', border: '1px solid rgba(102,126,234,0.2)',
                        borderRadius: '12px', padding: '12px 16px', marginBottom: '20px',
                        display: 'flex', gap: '20px', flexWrap: 'wrap',
                    }}>
                        <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                            📊 Score: <strong style={{ color: '#667eea' }}>{summary.financialScore}/900</strong>
                        </span>
                        <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                            💰 Income: <strong style={{ color: '#10b981' }}>₹{summary.monthlyIncome?.toLocaleString('en-IN')}/mo</strong>
                        </span>
                        <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                            ⚖️ Risk: <strong style={{ color: '#f59e0b' }}>{summary.riskProfile}</strong>
                        </span>
                        <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                            🏦 Net Worth: <strong style={{ color: '#a78bfa' }}>₹{summary.netWorth?.toLocaleString('en-IN')}</strong>
                        </span>
                    </div>
                )}

                {/* Chat Window */}
                <div className="card" style={{ padding: '0', display: 'flex', flexDirection: 'column', height: '480px' }}>
                    {/* Messages */}
                    <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {messages.map((msg, i) => (
                            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                                {msg.role === 'ai' && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                                        <div style={{ width: '24px', height: '24px', borderRadius: '6px', background: 'linear-gradient(135deg,#667eea,#764ba2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <Bot size={12} color="white" />
                                        </div>
                                        <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '500' }}>Finance OS AI</span>
                                        {msg.isDemo && <span className="badge badge-orange" style={{ fontSize: '10px', padding: '2px 6px' }}>DEMO</span>}
                                    </div>
                                )}
                                <div
                                    className={msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}
                                    dangerouslySetInnerHTML={{ __html: formatMarkdown(msg.text) }}
                                />
                            </div>
                        ))}

                        {loading && (
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                                <div style={{ width: '24px', height: '24px', borderRadius: '6px', background: 'linear-gradient(135deg,#667eea,#764ba2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Bot size={12} color="white" />
                                </div>
                                <div className="chat-bubble-ai" style={{ display: 'flex', gap: '6px', alignItems: 'center', padding: '14px' }}>
                                    {[0, 0.15, 0.3].map((d, i) => (
                                        <div key={i} style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#667eea', animation: `bounce 1s ${d}s infinite` }} />
                                    ))}
                                    <style>{`@keyframes bounce{0%,80%,100%{transform:translateY(0)}40%{transform:translateY(-6px)}}`}</style>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Quick prompts */}
                    {messages.length <= 1 && (
                        <div style={{ padding: '0 24px 12px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                            {QUICK_PROMPTS.map(p => (
                                <button key={p} onClick={() => send(p)} style={{
                                    background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                                    borderRadius: '20px', padding: '6px 12px', fontSize: '12px', color: 'var(--text-secondary)',
                                    cursor: 'pointer', transition: 'all 0.2s',
                                }} onMouseOver={e => (e.currentTarget.style.borderColor = '#667eea')}
                                    onMouseOut={e => (e.currentTarget.style.borderColor = 'var(--border)')}>
                                    <Sparkles size={10} style={{ display: 'inline', marginRight: '4px' }} />{p}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Input */}
                    <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border)', display: 'flex', gap: '10px' }}>
                        <input
                            className="input-field"
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
                            placeholder={premium ? 'Ask anything about your finances...' : 'Ask a financial question (demo mode)...'}
                            style={{ flex: 1 }}
                        />
                        <button
                            className="btn-primary"
                            onClick={() => send()}
                            disabled={!input.trim() || loading}
                            style={{ padding: '12px 16px', borderRadius: '10px' }}
                        >
                            <Send size={16} />
                        </button>
                    </div>
                </div>

                {/* Premium CTA */}
                {!premium && (
                    <div style={{
                        marginTop: '16px', background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.2)',
                        borderRadius: '12px', padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    }}>
                        <div>
                            <p style={{ fontSize: '14px', fontWeight: '600', marginBottom: '2px' }}>
                                <Crown size={14} color="#a78bfa" style={{ display: 'inline', marginRight: '6px' }} />
                                Upgrade for full AI Advisor access
                            </p>
                            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Get contextual advice based on your real financial data</p>
                        </div>
                        <Link href="/billing" style={{ textDecoration: 'none' }}>
                            <button className="btn-primary" style={{ fontSize: '13px', padding: '10px 18px' }}>
                                Upgrade to Premium
                            </button>
                        </Link>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
