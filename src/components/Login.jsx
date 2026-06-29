import React, { useState, useEffect } from 'react';
import { Lock, Monitor, LogIn, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import bgImage from '../assets/images/packaging_bg.png';

const HASH_KEY = 'hayat_admin_hash';
const INITIAL_PASSWORD = 'Mina';

async function hashPassword(plain) {
    const enc = new TextEncoder();
    const buf = await crypto.subtle.digest('SHA-256', enc.encode(plain));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

async function ensureHashInitialized() {
    if (!localStorage.getItem(HASH_KEY)) {
        const hash = await hashPassword(INITIAL_PASSWORD);
        localStorage.setItem(HASH_KEY, hash);
    }
}

async function changeAdminPassword(newPassword) {
    const hash = await hashPassword(newPassword);
    localStorage.setItem(HASH_KEY, hash);
}
window._changeAdminPassword = changeAdminPassword;

const Login = ({ onLogin }) => {
    const [mode, setMode]                 = useState(null);
    const [password, setPassword]         = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError]               = useState('');
    const [loading, setLoading]           = useState(false);
    const [ready, setReady]               = useState(false);
    const [mounted, setMounted]           = useState(false);

    useEffect(() => {
        ensureHashInitialized().then(() => setReady(true));
        const t = setTimeout(() => setMounted(true), 60);
        return () => clearTimeout(t);
    }, []);

    const selectMode = (m) => {
        setMode(m);
        setError('');
        setPassword('');
        setShowPassword(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (mode === 'employee') { onLogin('employee'); return; }
        setLoading(true);
        try {
            const hash   = await hashPassword(password);
            const stored = localStorage.getItem(HASH_KEY);
            if (hash === stored) { onLogin('admin'); }
            else { setError('كلمة المرور غير صحيحة'); }
        } catch {
            setError('خطأ في التحقق من كلمة المرور');
        } finally {
            setLoading(false);
        }
    };

    if (!ready) return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0f23' }}>
            <div style={{ width: 40, height: 40, border: '4px solid #6366f1', borderTopColor: 'transparent', borderRadius: '50%', animation: 'loginSpin 0.8s linear infinite' }} />
        </div>
    );

    const isAdmin    = mode === 'admin';
    const isEmployee = mode === 'employee';

    return (
        <div
            style={{
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                overflow: 'hidden',
                backgroundImage: `linear-gradient(135deg,rgba(8,12,30,0.97) 0%,rgba(18,14,55,0.97) 100%),url(${bgImage})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
            }}
            dir="rtl"
        >
            {/* Orbs */}
            <div style={{
                position: 'absolute', top: -120, right: -120,
                width: 480, height: 480, borderRadius: '50%', pointerEvents: 'none',
                background: 'radial-gradient(circle,rgba(99,102,241,0.18) 0%,transparent 70%)',
                animation: 'pulse 5s ease-in-out infinite',
            }} />
            <div style={{
                position: 'absolute', bottom: -100, left: -100,
                width: 400, height: 400, borderRadius: '50%', pointerEvents: 'none',
                background: 'radial-gradient(circle,rgba(16,185,129,0.14) 0%,transparent 70%)',
                animation: 'pulse 7s ease-in-out infinite',
            }} />

            {/* Card */}
            <div style={{
                position: 'relative', zIndex: 10,
                width: 440,
                opacity:   mounted ? 1 : 0,
                transform: mounted ? 'translateY(0)' : 'translateY(30px)',
                transition: 'opacity 0.55s ease, transform 0.55s ease',
            }}>
                {/* Accent bar */}
                <div style={{
                    height: 3, borderRadius: '4px 4px 0 0',
                    background: isAdmin   ? 'linear-gradient(90deg,#10b981,#f59e0b,#10b981)'
                              : isEmployee? 'linear-gradient(90deg,#6366f1,#a855f7,#6366f1)'
                              : 'rgba(255,255,255,0.08)',
                    transition: 'background 0.5s ease',
                }} />

                {/* Glass body */}
                <div style={{
                    background: 'rgba(15,22,48,0.88)',
                    backdropFilter: 'blur(24px)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderTop: 'none',
                    borderRadius: '0 0 24px 24px',
                    padding: 40,
                }}>

                    {/* Avatar */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, marginBottom: 36 }}>
                        <div style={{
                            width: 96, height: 96, borderRadius: '50%',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            position: 'relative',
                            background: isAdmin   ? 'rgba(16,185,129,0.15)'
                                      : isEmployee? 'rgba(99,102,241,0.15)'
                                      : 'rgba(255,255,255,0.05)',
                            border: isAdmin   ? '2px solid rgba(16,185,129,0.45)'
                                  : isEmployee? '2px solid rgba(99,102,241,0.45)'
                                  : '2px solid rgba(255,255,255,0.1)',
                            boxShadow: isAdmin   ? '0 0 28px rgba(16,185,129,0.22)'
                                     : isEmployee? '0 0 28px rgba(99,102,241,0.22)'
                                     : 'none',
                            transition: 'all 0.4s ease',
                        }}>
                            {mode && (
                                <div style={{
                                    position: 'absolute', inset: -6, borderRadius: '50%',
                                    border: '2px solid transparent',
                                    borderTopColor: isAdmin ? 'rgba(16,185,129,0.55)' : 'rgba(99,102,241,0.55)',
                                    animation: 'loginSpin 2.5s linear infinite',
                                }} />
                            )}
                            <span style={{
                                color: isAdmin   ? '#10b981'
                                     : isEmployee? '#6366f1'
                                     : 'rgba(255,255,255,0.2)',
                                display: 'flex',
                                transform: mode ? 'scale(1.1)' : 'scale(1)',
                                transition: 'all 0.4s ease',
                            }}>
                                {isAdmin ? <ShieldCheck size={42} /> : isEmployee ? <Monitor size={42} /> : <Lock size={38} />}
                            </span>
                        </div>

                        <div style={{ textAlign: 'center' }}>
                            <h1 style={{ color: 'white', fontSize: 24, fontWeight: 900, margin: 0 }}>
                                {isAdmin ? 'حساب الإدارة' : isEmployee ? 'دخول النظام' : 'تسجيل الدخول'}
                            </h1>
                            <p style={{ color: 'rgba(148,163,184,0.65)', fontSize: 13, fontWeight: 600, margin: '6px 0 0' }}>
                                شركة خير الحياة للتعبئة والتغليف
                            </p>
                        </div>
                    </div>

                    {/* ── اختيار الوضع ── */}
                    {!mode && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, animation: 'loginFadeUp 0.35s ease forwards' }}>
                            <button onClick={() => selectMode('employee')} style={{
                                display: 'flex', alignItems: 'center', gap: 16,
                                background: 'rgba(99,102,241,0.07)', border: '1.5px solid rgba(99,102,241,0.25)',
                                borderRadius: 16, padding: '16px 20px', cursor: 'pointer', width: '100%',
                                textAlign: 'right', transition: 'all 0.2s ease',
                            }}
                                onMouseEnter={e => { e.currentTarget.style.background='rgba(99,102,241,0.17)'; e.currentTarget.style.borderColor='rgba(99,102,241,0.5)'; e.currentTarget.style.transform='translateY(-2px)'; }}
                                onMouseLeave={e => { e.currentTarget.style.background='rgba(99,102,241,0.07)'; e.currentTarget.style.borderColor='rgba(99,102,241,0.25)'; e.currentTarget.style.transform='translateY(0)'; }}
                            >
                                <div style={{ width: 52, height: 52, borderRadius: 12, flexShrink: 0, background: 'rgba(99,102,241,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6366f1' }}>
                                    <Monitor size={26} />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <p style={{ color: 'white', fontSize: 16, fontWeight: 800, margin: 0 }}>دخول للنظام</p>
                                    <p style={{ color: 'rgba(148,163,184,0.6)', fontSize: 12, fontWeight: 600, margin: '3px 0 0' }}>بدون كلمة مرور</p>
                                </div>
                                <LogIn size={18} style={{ color: 'rgba(99,102,241,0.5)', flexShrink: 0 }} />
                            </button>

                            <button onClick={() => selectMode('admin')} style={{
                                display: 'flex', alignItems: 'center', gap: 16,
                                background: 'rgba(16,185,129,0.07)', border: '1.5px solid rgba(16,185,129,0.25)',
                                borderRadius: 16, padding: '16px 20px', cursor: 'pointer', width: '100%',
                                textAlign: 'right', transition: 'all 0.2s ease',
                            }}
                                onMouseEnter={e => { e.currentTarget.style.background='rgba(16,185,129,0.17)'; e.currentTarget.style.borderColor='rgba(16,185,129,0.5)'; e.currentTarget.style.transform='translateY(-2px)'; }}
                                onMouseLeave={e => { e.currentTarget.style.background='rgba(16,185,129,0.07)'; e.currentTarget.style.borderColor='rgba(16,185,129,0.25)'; e.currentTarget.style.transform='translateY(0)'; }}
                            >
                                <div style={{ width: 52, height: 52, borderRadius: 12, flexShrink: 0, background: 'rgba(16,185,129,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981' }}>
                                    <ShieldCheck size={26} />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <p style={{ color: 'white', fontSize: 16, fontWeight: 800, margin: 0 }}>حساب الإدارة</p>
                                    <p style={{ color: 'rgba(148,163,184,0.6)', fontSize: 12, fontWeight: 600, margin: '3px 0 0' }}>يتطلب كلمة مرور</p>
                                </div>
                                <LogIn size={18} style={{ color: 'rgba(16,185,129,0.5)', flexShrink: 0 }} />
                            </button>
                        </div>
                    )}

                    {/* ── دخول مباشر ── */}
                    {isEmployee && (
                        <div style={{ animation: 'loginFadeUp 0.35s ease forwards' }}>
                            <p style={{ color: 'rgba(148,163,184,0.65)', textAlign: 'center', fontSize: 14, fontWeight: 600, marginBottom: 20 }}>
                                سيتم دخولك مباشرةً بصلاحيات النظام
                            </p>
                            <button onClick={() => onLogin('employee')} style={{
                                width: '100%', height: 52, borderRadius: 14,
                                background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
                                border: 'none', color: 'white', fontSize: 17, fontWeight: 800,
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                                cursor: 'pointer', boxShadow: '0 8px 24px rgba(99,102,241,0.35)',
                                transition: 'all 0.2s ease',
                            }}
                                onMouseEnter={e => { e.currentTarget.style.opacity='0.9'; e.currentTarget.style.transform='translateY(-1px)'; }}
                                onMouseLeave={e => { e.currentTarget.style.opacity='1'; e.currentTarget.style.transform='translateY(0)'; }}
                            >
                                <LogIn size={20} /> دخول للنظام
                            </button>
                            <button onClick={() => selectMode(null)} style={{ width: '100%', background: 'none', border: 'none', color: 'rgba(148,163,184,0.5)', fontSize: 13, fontWeight: 700, marginTop: 14, cursor: 'pointer' }}
                                onMouseEnter={e => e.currentTarget.style.color='white'}
                                onMouseLeave={e => e.currentTarget.style.color='rgba(148,163,184,0.5)'}
                            >← رجوع</button>
                        </div>
                    )}

                    {/* ── باسورد الإدارة ── */}
                    {isAdmin && (
                        <form onSubmit={handleSubmit} style={{ animation: 'loginFadeUp 0.35s ease forwards' }}>
                            <div style={{ marginBottom: 16 }}>
                                <label style={{ display: 'block', color: 'rgba(148,163,184,0.65)', fontSize: 12, fontWeight: 700, marginBottom: 8 }}>
                                    كلمة مرور الإدارة
                                </label>
                                <div style={{ position: 'relative' }}>
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={password}
                                        onChange={e => { setPassword(e.target.value); setError(''); }}
                                        autoFocus
                                        placeholder="أدخل كلمة المرور..."
                                        style={{
                                            width: '100%', height: 52, borderRadius: 12,
                                            background: 'rgba(0,0,0,0.35)',
                                            border: error ? '2px solid rgba(239,68,68,0.6)' : '2px solid rgba(16,185,129,0.3)',
                                            color: 'white', fontSize: 15, fontWeight: 700,
                                            padding: '0 16px 0 44px', outline: 'none',
                                            letterSpacing: '0.12em', boxSizing: 'border-box',
                                            transition: 'border-color 0.2s', fontFamily: 'inherit',
                                        }}
                                        onFocus={e  => { if (!error) e.target.style.borderColor='rgba(16,185,129,0.7)'; }}
                                        onBlur={e   => { if (!error) e.target.style.borderColor='rgba(16,185,129,0.3)'; }}
                                    />
                                    <button type="button" onClick={() => setShowPassword(v => !v)} style={{
                                        position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                                        background: 'none', border: 'none', color: 'rgba(148,163,184,0.5)', cursor: 'pointer', display: 'flex',
                                    }}>
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                                {error && <p style={{ color: '#ef4444', fontSize: 13, fontWeight: 700, marginTop: 6 }}>{error}</p>}
                            </div>

                            <button type="submit" disabled={loading || !password} style={{
                                width: '100%', height: 52, borderRadius: 14,
                                background: loading || !password ? 'rgba(16,185,129,0.3)' : 'linear-gradient(135deg,#10b981,#059669)',
                                border: 'none', color: 'white', fontSize: 17, fontWeight: 800,
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                                cursor: loading || !password ? 'not-allowed' : 'pointer',
                                boxShadow: loading || !password ? 'none' : '0 8px 24px rgba(16,185,129,0.3)',
                                transition: 'all 0.2s ease',
                            }}
                                onMouseEnter={e => { if (!loading && password) { e.currentTarget.style.opacity='0.9'; e.currentTarget.style.transform='translateY(-1px)'; } }}
                                onMouseLeave={e => { e.currentTarget.style.opacity='1'; e.currentTarget.style.transform='translateY(0)'; }}
                            >
                                <ShieldCheck size={20} />
                                {loading ? 'جاري التحقق...' : 'دخول الإدارة'}
                            </button>

                            <button type="button" onClick={() => selectMode(null)} style={{ width: '100%', background: 'none', border: 'none', color: 'rgba(148,163,184,0.5)', fontSize: 13, fontWeight: 700, marginTop: 14, cursor: 'pointer' }}
                                onMouseEnter={e => e.currentTarget.style.color='white'}
                                onMouseLeave={e => e.currentTarget.style.color='rgba(148,163,184,0.5)'}
                            >← رجوع</button>
                        </form>
                    )}
                </div>
            </div>

            {/* Footer */}
            <p style={{
                position: 'relative', zIndex: 10,
                color: 'rgba(255,255,255,0.15)', fontSize: 11, fontWeight: 700,
                letterSpacing: '0.2em', textTransform: 'uppercase', marginTop: 24,
                opacity: mounted ? 1 : 0, transition: 'opacity 0.8s ease 0.4s',
            }}>
                Khair Al-Hayat © 2025
            </p>

            <style>{`
                @keyframes loginFadeUp {
                    from { opacity:0; transform:translateY(10px); }
                    to   { opacity:1; transform:translateY(0); }
                }
                @keyframes loginSpin {
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
};

export default Login;
