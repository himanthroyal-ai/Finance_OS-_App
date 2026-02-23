'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { BarChart3, Zap, TrendingUp, Bot } from 'lucide-react';

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (user) {
        router.push(user.onboardingDone ? '/dashboard' : '/onboarding');
      } else {
        router.push('/auth/login');
      }
    }
  }, [user, loading, router]);

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg-primary)',
    }}>
      <div style={{ textAlign: 'center', animation: 'fadeIn 0.5s ease-out' }}>
        <div style={{
          width: '64px', height: '64px', borderRadius: '16px',
          background: 'linear-gradient(135deg, #667eea, #764ba2)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 24px', boxShadow: '0 0 30px rgba(139,92,246,0.4)',
        }}>
          <BarChart3 size={32} color="white" />
        </div>
        <h1 style={{ fontSize: '28px', fontWeight: '800', marginBottom: '8px' }}>
          <span className="gradient-text">Finance OS</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Redirecting you...</p>
        <div style={{
          width: '40px', height: '40px', borderRadius: '50%', margin: '24px auto 0',
          border: '3px solid var(--border)', borderTopColor: '#667eea',
          animation: 'spin 1s linear infinite',
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    </div>
  );
}
