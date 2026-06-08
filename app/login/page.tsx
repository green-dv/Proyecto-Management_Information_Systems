'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    window.history.pushState(null, '', window.location.href);
    window.onpopstate = function () {
      window.history.pushState(null, '', window.location.href);
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error);
      return;
    }

    const rol = data.usuario.rol.toLowerCase();
    if      (rol === 'administrador') router.push('/admin/dashboard');
    else if (rol === 'estudiante')    router.push('/estudiante/dashboard');
    else if (rol === 'docente')       router.push('/docente/dashboard');
    else                              router.push('/staff/dashboard');
  };

  return (
    <>
      <style>{`
        /* ── Login-specific styles (import globals.css in _app/layout) ── */

        .login-root {
          min-height: 100vh;
          display: flex;
          font-family: 'Barlow', sans-serif;
          background: #F4F6FA;
        }

        /* ── Left panel – brand ── */
        .login-panel-brand {
          width: 52%;
          background: #111C42;
          position: relative;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: flex-start;
          padding: 64px 72px;
          overflow: hidden;
          flex-shrink: 0;
        }

        /* Decorative geometry */
        .login-panel-brand::before {
          content: '';
          position: absolute;
          right: -120px; bottom: -120px;
          width: 520px; height: 520px;
          border-radius: 50%;
          border: 2px solid rgba(255,255,255,0.04);
        }
        .login-panel-brand::after {
          content: '';
          position: absolute;
          right: -60px; bottom: -60px;
          width: 360px; height: 360px;
          border-radius: 50%;
          border: 2px solid rgba(255,255,255,0.06);
        }

        .brand-geo-line {
          position: absolute;
          right: 0; top: 0; bottom: 0;
          width: 3px;
          background: linear-gradient(to bottom,
            transparent 0%,
            #E03030 25%,
            #3A4F9A 65%,
            transparent 100%);
          opacity: 0.5;
        }

        .brand-top-stripe {
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 3px;
          background: linear-gradient(to right, #E03030, #1C2B5E 60%, transparent);
        }

        /* Repeating diagonal line pattern */
        .brand-pattern {
          position: absolute;
          inset: 0;
          background-image: repeating-linear-gradient(
            -45deg,
            rgba(255,255,255,0.015) 0px,
            rgba(255,255,255,0.015) 1px,
            transparent 1px,
            transparent 12px
          );
        }

        .brand-logo-wrap {
          position: relative;
          z-index: 1;
          margin-bottom: 40px;
        }
        .brand-logo-letters {
          display: flex;
          align-items: baseline;
          gap: 2px;
          line-height: 1;
        }
        .brand-cba {
          font-family: 'Barlow Condensed', sans-serif;
          font-weight: 700;
          font-size: 5.5rem;
          color: #fff;
          letter-spacing: -0.02em;
          line-height: 1;
        }
        .brand-cba span {
          color: #E03030;
        }
        .brand-sub {
          font-family: 'Barlow Condensed', sans-serif;
          font-weight: 400;
          font-size: 0.875rem;
          letter-spacing: 0.28em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.4);
          margin-top: 8px;
        }

        .brand-headline {
          position: relative;
          z-index: 1;
        }
        .brand-headline h1 {
          font-family: 'Barlow Condensed', sans-serif;
          font-weight: 700;
          font-size: 2.75rem;
          line-height: 1.1;
          color: #fff;
          max-width: 380px;
        }
        .brand-headline h1 em {
          font-style: normal;
          color: #E03030;
        }
        .brand-headline p {
          margin-top: 16px;
          font-size: 0.9375rem;
          line-height: 1.65;
          color: rgba(255,255,255,0.45);
          max-width: 340px;
        }

        .brand-pills {
          position: relative;
          z-index: 1;
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 48px;
        }
        .brand-pill {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 7px 16px;
          border-radius: 999px;
          border: 1px solid rgba(255,255,255,0.1);
          background: rgba(255,255,255,0.05);
          font-size: 0.8125rem;
          font-weight: 500;
          color: rgba(255,255,255,0.6);
        }
        .brand-pill-dot {
          width: 6px; height: 6px;
          border-radius: 50%;
          background: #E03030;
          flex-shrink: 0;
        }

        /* ── Right panel – form ── */
        .login-panel-form {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 48px 40px;
          position: relative;
        }

        .login-card {
          width: 100%;
          max-width: 420px;
          animation: fadeInUp 0.55s cubic-bezier(0.16, 1, 0.3, 1) both;
        }

        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(18px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .login-eyebrow {
          font-family: 'Barlow Condensed', sans-serif;
          font-weight: 600;
          font-size: 0.6875rem;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #E03030;
          margin-bottom: 12px;
        }

        .login-title {
          font-family: 'Barlow Condensed', sans-serif;
          font-weight: 700;
          font-size: 2rem;
          color: #1C2B5E;
          line-height: 1.1;
          margin-bottom: 6px;
        }

        .login-subtitle {
          font-size: 0.9rem;
          color: #8A97B8;
          margin-bottom: 40px;
        }

        /* Form elements */
        .lf-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
          margin-bottom: 22px;
        }

        .lf-label {
          font-family: 'Barlow Condensed', sans-serif;
          font-weight: 600;
          font-size: 0.6875rem;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #5C6B8A;
        }

        .lf-input-wrap {
          position: relative;
        }

        .lf-input {
          width: 100%;
          height: 48px;
          padding: 0 44px 0 16px;
          font-family: 'Barlow', sans-serif;
          font-size: 0.9375rem;
          color: #1A2440;
          background: #fff;
          border: 1.5px solid #DDE3F0;
          border-radius: 8px;
          outline: none;
          transition: border-color 0.25s ease, box-shadow 0.25s ease;
          -webkit-appearance: none;
        }
        .lf-input::placeholder { color: #BCC5DC; }
        .lf-input:hover { border-color: #BCC5DC; }
        .lf-input:focus {
          border-color: #3A4F9A;
          box-shadow: 0 0 0 3px rgba(58,79,154,0.14);
        }

        .lf-icon {
          position: absolute;
          right: 14px; top: 50%;
          transform: translateY(-50%);
          width: 18px; height: 18px;
          color: #BCC5DC;
          pointer-events: none;
        }

        /* Error state */
        .lf-input.has-error {
          border-color: #E03030;
          box-shadow: 0 0 0 3px rgba(224,48,48,0.12);
        }

        .login-error {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 16px;
          background: rgba(224,48,48,0.07);
          border: 1px solid rgba(224,48,48,0.2);
          border-left: 3px solid #E03030;
          border-radius: 8px;
          font-size: 0.875rem;
          color: #B52020;
          font-weight: 500;
          margin-bottom: 22px;
          animation: shake 0.35s ease;
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25%  { transform: translateX(-4px); }
          75%  { transform: translateX(4px); }
        }

        /* Submit button */
        .login-btn {
          width: 100%;
          height: 50px;
          margin-top: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          font-family: 'Barlow Condensed', sans-serif;
          font-weight: 700;
          font-size: 0.9375rem;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #fff;
          background: #1C2B5E;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          position: relative;
          overflow: hidden;
          transition: background 0.25s ease, box-shadow 0.25s ease, transform 0.15s ease;
        }
        .login-btn::after {
          content: '';
          position: absolute;
          left: 0; top: 0; right: 0;
          height: 2px;
          background: linear-gradient(to right, #E03030, transparent);
          opacity: 0;
          transition: opacity 0.25s ease;
        }
        .login-btn:hover {
          background: #263475;
          box-shadow: 0 6px 24px rgba(17,28,66,0.25);
        }
        .login-btn:hover::after { opacity: 1; }
        .login-btn:active { transform: scale(0.98); }
        .login-btn:disabled {
          opacity: 0.65;
          cursor: not-allowed;
          transform: none;
        }

        /* Spinner */
        .login-spinner {
          width: 18px; height: 18px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        /* Extras */
        .login-divider {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 28px 0 0;
        }
        .login-divider-line {
          flex: 1;
          height: 1px;
          background: #EEF1F8;
        }
        .login-divider-text {
          font-size: 0.75rem;
          color: #BCC5DC;
          font-weight: 500;
        }

        .login-footer {
          margin-top: 32px;
          padding-top: 24px;
          border-top: 1px solid #EEF1F8;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .login-footer-brand {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .login-footer-dot {
          width: 8px; height: 8px;
          border-radius: 50%;
          background: #E03030;
        }
        .login-footer-name {
          font-family: 'Barlow Condensed', sans-serif;
          font-weight: 700;
          font-size: 0.8125rem;
          letter-spacing: 0.06em;
          color: #3E4E6E;
        }
        .login-footer-version {
          font-size: 0.75rem;
          color: #BCC5DC;
        }

        /* Responsive */
        @media (max-width: 768px) {
          .login-panel-brand { display: none; }
          .login-panel-form  { padding: 40px 24px; }
        }
      `}</style>

      <div className="login-root">

        {/* ── Brand Panel ── */}
        <div className="login-panel-brand">
          <div className="brand-top-stripe" />
          <div className="brand-pattern" />
          <div className="brand-geo-line" />

          <div className="brand-logo-wrap">
            <div className="brand-logo-letters">
              <span className="brand-cba">CB<span>A</span></span>
            </div>
            <div className="brand-sub">Santa Cruz · Sistema CRM</div>
          </div>

          <div className="brand-headline">
            <h1>Gestión académica <em>inteligente</em></h1>
            <p>
              Administra estudiantes, docentes y procesos educativos
              desde una plataforma unificada y segura.
            </p>
          </div>

          <div className="brand-pills">
            {['Estudiantes', 'Docentes', 'Administración', 'Reportes'].map(label => (
              <div className="brand-pill" key={label}>
                <span className="brand-pill-dot" />
                {label}
              </div>
            ))}
          </div>
        </div>

        {/* ── Form Panel ── */}
        <div className="login-panel-form">
          <div className="login-card">

            <p className="login-eyebrow">Portal Institucional</p>
            <h2 className="login-title">Iniciar sesión</h2>
            <p className="login-subtitle">Ingresa tus credenciales para continuar</p>

            {error && (
              <div className="login-error">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5"/>
                  <path d="M8 4.5v4M8 10.5v1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                {error}
              </div>
            )}

            <form onSubmit={handleLogin}>
              <div className="lf-group">
                <label className="lf-label">Correo electrónico</label>
                <div className="lf-input-wrap">
                  <input
                    type="email"
                    required
                    placeholder="nombre@cba.edu.bo"
                    className={`lf-input${error ? ' has-error' : ''}`}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <svg className="lf-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M2.5 5.5A1.5 1.5 0 014 4h12a1.5 1.5 0 011.5 1.5v9A1.5 1.5 0 0116 16H4a1.5 1.5 0 01-1.5-1.5v-9z"/>
                    <path d="M2.5 6l7.5 5 7.5-5" strokeLinecap="round"/>
                  </svg>
                </div>
              </div>

              <div className="lf-group">
                <label className="lf-label">Contraseña</label>
                <div className="lf-input-wrap">
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    className={`lf-input${error ? ' has-error' : ''}`}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <svg className="lf-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <rect x="3" y="9" width="14" height="9" rx="1.5"/>
                    <path d="M6.5 9V6.5a3.5 3.5 0 017 0V9" strokeLinecap="round"/>
                  </svg>
                </div>
              </div>

              <button
                type="submit"
                className="login-btn"
                disabled={loading}
              >
                {loading ? (
                  <span className="login-spinner" />
                ) : (
                  <>
                    Ingresar
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </>
                )}
              </button>
            </form>

            <div className="login-footer">
              <div className="login-footer-brand">
                <div className="login-footer-dot" />
                <span className="login-footer-name">CBA La Paz</span>
              </div>
              <span className="login-footer-version">v2.0 · 2026</span>
            </div>
          </div>
        </div>

      </div>
    </>
  );
}
