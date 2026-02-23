'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { BarChart3, Mail, Lock, User, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { authApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import toast from 'react-hot-toast';
import Link from 'next/link';

const schema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, { message: 'Passwords do not match', path: ['confirmPassword'] });

type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
    const { refetch } = useAuth();
    const router = useRouter();
    const [showPass, setShowPass] = useState(false);
    const [loading, setLoading] = useState(false);

    const { register, handleSubmit, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema) });

    const onSubmit = async (data: FormData) => {
        setLoading(true);
        try {
            await authApi.register({ name: data.name, email: data.email, password: data.password });
            await refetch();
            toast.success('Account created! Let\'s set up your profile.');
            router.push('/onboarding');
        } catch (err: any) {
            toast.error(err?.response?.data?.error || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };



    return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)', padding: '40px 20px' }}>
            {/* Background orbs */}
            <div style={{ position: 'fixed', width: '400px', height: '400px', borderRadius: '50%', background: 'rgba(139,92,246,0.08)', top: '-100px', right: '-100px', filter: 'blur(100px)', zIndex: 0 }} />
            <div style={{ position: 'fixed', width: '300px', height: '300px', borderRadius: '50%', background: 'rgba(59,130,246,0.08)', bottom: '-80px', left: '-80px', filter: 'blur(80px)', zIndex: 0 }} />

            <div style={{ width: '100%', maxWidth: '440px', position: 'relative', zIndex: 1, animation: 'fadeIn 0.5s ease-out' }}>
                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                    <div style={{
                        width: '56px', height: '56px', borderRadius: '14px',
                        background: 'linear-gradient(135deg, #667eea, #764ba2)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px',
                        boxShadow: '0 0 24px rgba(139,92,246,0.4)',
                    }}>
                        <BarChart3 size={26} color="white" />
                    </div>
                    <h1 style={{ fontSize: '26px', fontWeight: '800', marginBottom: '8px' }}>Create your account</h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
                        Already have one?{' '}
                        <Link href="/auth/login" style={{ color: '#a78bfa', textDecoration: 'none', fontWeight: '500' }}>Sign in</Link>
                    </p>
                </div>

                <div className="card" style={{ padding: '32px' }}>


                    <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div>
                            <label className="label">Full Name</label>
                            <div style={{ position: 'relative' }}>
                                <User size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                <input {...register('name')} placeholder="Arjun Sharma" className="input-field" style={{ paddingLeft: '38px' }} />
                            </div>
                            {errors.name && <p style={{ color: 'var(--accent-red)', fontSize: '12px', marginTop: '4px' }}>{errors.name.message}</p>}
                        </div>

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
                                <input {...register('password')} type={showPass ? 'text' : 'password'} placeholder="Min. 8 characters" className="input-field" style={{ paddingLeft: '38px', paddingRight: '44px' }} />
                                <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                            {errors.password && <p style={{ color: 'var(--accent-red)', fontSize: '12px', marginTop: '4px' }}>{errors.password.message}</p>}
                        </div>

                        <div>
                            <label className="label">Confirm Password</label>
                            <div style={{ position: 'relative' }}>
                                <Lock size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                                <input {...register('confirmPassword')} type="password" placeholder="Repeat password" className="input-field" style={{ paddingLeft: '38px' }} />
                            </div>
                            {errors.confirmPassword && <p style={{ color: 'var(--accent-red)', fontSize: '12px', marginTop: '4px' }}>{errors.confirmPassword.message}</p>}
                        </div>

                        <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', justifyContent: 'center', padding: '14px', fontSize: '15px', marginTop: '8px' }}>
                            {loading ? 'Creating account...' : <>Create account <ArrowRight size={16} /></>}
                        </button>
                    </form>
                </div>

                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '20px', textAlign: 'center' }}>
                    🔒 Your financial data is encrypted and never shared.
                </p>
            </div>
        </div>
    );
}
