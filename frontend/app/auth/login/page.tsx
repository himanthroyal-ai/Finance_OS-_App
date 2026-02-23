'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { BarChart3, Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { authApi } from '@/lib/api';
import toast from 'react-hot-toast';
import Link from 'next/link';

const schema = z.object({
    email: z.string().email('Invalid email'),
    password: z.string().min(1, 'Password is required'),
});
type FormData = z.infer<typeof schema>;

export default function LoginPage() {
    const { login, refetch } = useAuth();
    const router = useRouter();
    const [showPass, setShowPass] = useState(false);
    const [loading, setLoading] = useState(false);

    const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
        resolver: zodResolver(schema),
    });

    const onSubmit = async (data: FormData) => {
        setLoading(true);
        try {
            await login(data.email, data.password);
            await refetch();
            toast.success('Welcome back!');
            router.push('/dashboard');
        } catch (err: any) {
            toast.error(err?.response?.data?.error || 'Login failed');
        } finally {
            setLoading(false);
        }
    };



    return (
        <div style={{
            minHeight: '100vh', display: 'grid', gridTemplateColumns: '1fr 1fr',
            background: 'var(--bg-primary)',
        }}>
            {/* Left: Hero */}
            <div style={{
                background: 'linear-gradient(135deg, #0d1529 0%, #1a1040 50%, #0a0f1e 100%)',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                padding: '60px', position: 'relative', overflow: 'hidden',
            }}>
                {/* Glow orbs */}
                <div style={{ position: 'absolute', width: '300px', height: '300px', borderRadius: '50%', background: 'rgba(139,92,246,0.15)', top: '10%', left: '10%', filter: 'blur(80px)' }} />
                <div style={{ position: 'absolute', width: '200px', height: '200px', borderRadius: '50%', background: 'rgba(59,130,246,0.15)', bottom: '20%', right: '10%', filter: 'blur(60px)' }} />

                <div style={{ position: 'relative', zIndex: 1, maxWidth: '380px', animation: 'fadeIn 0.6s ease-out' }}>
                    <div style={{
                        width: '64px', height: '64px', borderRadius: '16px',
                        background: 'linear-gradient(135deg, #667eea, #764ba2)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '32px',
                        boxShadow: '0 0 30px rgba(139,92,246,0.4)',
                    }}>
                        <BarChart3 size={32} color="white" />
                    </div>

                    <h1 style={{ fontSize: '36px', fontWeight: '800', lineHeight: '1.2', marginBottom: '16px' }}>
                        Your <span className="gradient-text">Financial OS</span><br />for India
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '16px', lineHeight: '1.7', marginBottom: '40px' }}>
                        AI-powered automation. Smart investments. Real-time tracking. Built for the ambitious Indian professional.
                    </p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {[
                            { icon: '🤖', title: 'AI Financial Advisor', desc: 'Personalized advice in plain Hindi/English' },
                            { icon: '⚡', title: 'Smart Automation', desc: 'Auto-allocate income by risk profile' },
                            { icon: '📈', title: 'SIP & Investment Tracker', desc: 'Monitor all your mutual funds in one place' },
                        ].map(({ icon, title, desc }) => (
                            <div key={title} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                                <span style={{ fontSize: '20px', marginTop: '2px' }}>{icon}</span>
                                <div>
                                    <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)' }}>{title}</div>
                                    <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{desc}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right: Login Form */}
            <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                padding: '60px 40px',
            }}>
                <div style={{ width: '100%', maxWidth: '380px', animation: 'fadeIn 0.5s ease-out' }}>
                    <h2 style={{ fontSize: '28px', fontWeight: '800', marginBottom: '8px' }}>Welcome back</h2>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '32px', fontSize: '14px' }}>
                        Don&apos;t have an account?{' '}
                        <Link href="/auth/register" style={{ color: '#a78bfa', textDecoration: 'none', fontWeight: '500' }}>
                            Sign up free
                        </Link>
                    </p>



                    <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div>
                            <label className="label">Email address</label>
                            <div style={{ position: 'relative' }}>
                                <Mail size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                <input {...register('email')} type="email" placeholder="you@example.com" className="input-field" style={{ paddingLeft: '38px' }} />
                            </div>
                            {errors.email && <p style={{ color: 'var(--accent-red)', fontSize: '12px', marginTop: '4px' }}>{errors.email.message}</p>}
                        </div>

                        <div>
                            <label className="label">Password</label>
                            <div style={{ position: 'relative' }}>
                                <Lock size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                <input {...register('password')} type={showPass ? 'text' : 'password'} placeholder="••••••••" className="input-field" style={{ paddingLeft: '38px', paddingRight: '44px' }} />
                                <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                            {errors.password && <p style={{ color: 'var(--accent-red)', fontSize: '12px', marginTop: '4px' }}>{errors.password.message}</p>}
                        </div>

                        <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', justifyContent: 'center', padding: '14px', fontSize: '15px' }}>
                            {loading ? 'Signing in...' : <>Sign in <ArrowRight size={16} /></>}
                        </button>
                    </form>

                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '24px', textAlign: 'center', lineHeight: '1.6' }}>
                        By signing in, you agree to our Terms of Service and Privacy Policy.
                    </p>
                </div>
            </div>
        </div>
    );
}
