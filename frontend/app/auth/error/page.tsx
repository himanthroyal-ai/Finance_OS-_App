'use client';
import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';

export default function AuthErrorPage() {
    return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)' }}>
            <div style={{ textAlign: 'center', maxWidth: '400px', animation: 'fadeIn 0.4s ease-out' }}>
                <div style={{ width: '60px', height: '60px', borderRadius: '16px', background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                    <AlertTriangle size={28} color="#ef4444" />
                </div>
                <h1 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '10px' }}>Authentication Failed</h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '28px' }}>
                    Something went wrong with Google sign-in. This can happen if the OAuth credentials are not configured.
                </p>
                <Link href="/auth/login" style={{ textDecoration: 'none' }}>
                    <button className="btn-primary">Back to Login</button>
                </Link>
            </div>
        </div>
    );
}
