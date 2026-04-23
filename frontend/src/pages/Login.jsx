import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Globe } from 'lucide-react';
import { auth } from '../api';

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@boldanalytics.io');
  const [password, setPassword] = useState('password123');
  const [mode, setMode] = useState('portal');
  const [error, setError] = useState('');

  const [isLogin, setIsLogin] = useState(true);
  const [success, setSuccess] = useState('');

  const handleAuth = (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (isLogin) {
      auth.login(email, password)
        .then(res => {
          localStorage.setItem('token', res.data.token);
          localStorage.setItem('user', JSON.stringify(res.data.user));
          if (mode === 'admin') {
            navigate('/admin/analytics');
          } else {
            navigate('/portal/usage');
          }
        })
        .catch(err => {
          setError(err.response?.data?.error || err.response?.data?.message || 'Login failed');
        });
    } else {
      auth.signup({ email, password, plan: 'free' })
        .then(res => {
          setSuccess('Account created successfully! Please sign in.');
          setIsLogin(true);
        })
        .catch(err => {
          setError(err.response?.data?.error || err.response?.data?.message || 'Signup failed');
        });
    }
  };

  return (
    <div className="login-container" style={{
      minHeight: '100vh',
      background: 'var(--bg-color)',
      backgroundImage: 'radial-gradient(circle at 2px 2px, #1a1a1a 1px, transparent 0)',
      backgroundSize: '40px 40px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px'
    }}>
      <div style={{
        maxWidth: '1200px',
        width: '100%',
        display: 'flex',
        gap: '80px',
        alignItems: 'center'
      }}>
        {/* Left Side: Info */}
        <div style={{ flex: 1 }}>
          <div className="logo" style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '80px' }}>
            <div style={{ width: '32px', height: '32px', background: '#fff', borderRadius: '4px', color: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>A</div>
            <span style={{ fontWeight: '600', fontSize: '18px' }}>AIVA</span>
          </div>

          <div style={{ marginBottom: '40px' }}>
             <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-green)', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 'bold', marginBottom: '16px' }}>
               <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent-green)' }} />
               Geospatial API - India
             </div>
             <h1 style={{ fontSize: '56px', fontWeight: '700', lineHeight: '1.1', marginBottom: '24px' }}>
               649,481 villages.<br />
               Sub-100ms fuzzy search.
             </h1>
             <p style={{ color: 'var(--text-secondary)', fontSize: '18px', maxWidth: '480px', lineHeight: '1.6' }}>
               Tiered access to the complete administrative hierarchy — states, districts, sub-districts, villages — with MDDS codes and PG Trigram search.
             </p>
          </div>

          <div style={{ display: 'flex', gap: '20px' }}>
             <div className="glass" style={{ padding: '20px', borderRadius: '12px', flex: 1 }}>
               <div style={{ color: 'var(--text-secondary)', fontSize: '10px', textTransform: 'uppercase', marginBottom: '8px' }}>P95</div>
               <div style={{ fontSize: '24px', fontWeight: '600' }}>142ms</div>
             </div>
             <div className="glass" style={{ padding: '20px', borderRadius: '12px', flex: 1 }}>
               <div style={{ color: 'var(--text-secondary)', fontSize: '10px', textTransform: 'uppercase', marginBottom: '8px' }}>Uptime</div>
               <div style={{ fontSize: '24px', fontWeight: '600' }}>99.98%</div>
             </div>
             <div className="glass" style={{ padding: '20px', borderRadius: '12px', flex: 1 }}>
               <div style={{ color: 'var(--text-secondary)', fontSize: '10px', textTransform: 'uppercase', marginBottom: '8px' }}>Records</div>
               <div style={{ fontSize: '24px', fontWeight: '600' }}>649K</div>
             </div>
          </div>
        </div>

        {/* Right Side: Form */}
        <div style={{ width: '440px' }}>
          <div className="glass" style={{ padding: '40px', borderRadius: '24px' }}>
            <h2 style={{ fontSize: '28px', marginBottom: '8px' }}>{isLogin ? 'Sign in to portal' : 'Create an account'}</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '32px' }}>
              {isLogin ? 'Sign in to access your B2B portal dashboard.' : 'Register to get API keys and access the portal.'}
            </p>
            
            {/* Mode selection removed as requested */}

            {error && <div style={{ color: 'var(--accent-red)', fontSize: '13px', marginBottom: '16px', textAlign: 'center' }}>{error}</div>}
            {success && <div style={{ color: 'var(--accent-green)', fontSize: '13px', marginBottom: '16px', textAlign: 'center' }}>{success}</div>}

            <form onSubmit={handleAuth}>
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '10px', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '1px' }}>Email</label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ width: '100%', background: '#0a0a0a', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '12px', color: '#fff' }}
                  required
                />
              </div>
              <div style={{ marginBottom: '32px' }}>
                <label style={{ display: 'block', fontSize: '10px', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '1px' }}>Password</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ width: '100%', background: '#0a0a0a', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '12px', color: '#fff' }}
                  required
                />
              </div>

              <button type="submit" style={{ width: '100%', background: '#fff', color: '#000', padding: '14px', borderRadius: '8px', fontWeight: '600', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                {isLogin ? 'Continue to Portal' : 'Sign Up'} <ArrowRight size={18} />
              </button>
            </form>
            
            <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '13px', color: 'var(--text-secondary)' }}>
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <button 
                onClick={() => { setIsLogin(!isLogin); setError(''); setSuccess(''); }}
                style={{ color: '#fff', fontWeight: '600' }}
              >
                {isLogin ? 'Sign up' : 'Sign in'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
