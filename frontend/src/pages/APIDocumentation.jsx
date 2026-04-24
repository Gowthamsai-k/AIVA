import React from 'react';
import { Book, Key, Shield, Code, Terminal, Layers } from 'lucide-react';

const APIDocumentation = () => {
  const sections = [
    {
      title: "Authentication",
      icon: Key,
      content: (
        <>
          <p>All API requests require an API key to be passed in the request header. You can manage your API keys in the <strong>API Keys</strong> section.</p>
          <div className="code-block" style={{ background: '#0a0a0a', padding: '20px', borderRadius: '12px', border: '1px solid var(--border-color)', marginTop: '16px' }}>
            <div style={{ color: 'var(--text-secondary)', fontSize: '12px', marginBottom: '8px', textTransform: 'uppercase' }}>Header</div>
            <code style={{ color: 'var(--accent-green)' }}>x-api-key: your_api_key_here</code>
          </div>
        </>
      )
    },
    {
      title: "Base URL",
      icon: Layers,
      content: (
        <>
          <p>The base URL for all API endpoints is:</p>
          <div className="code-block" style={{ background: '#0a0a0a', padding: '20px', borderRadius: '12px', border: '1px solid var(--border-color)', marginTop: '16px' }}>
            <code style={{ color: 'var(--accent-blue)' }}>https://aiva-platform.onrender.com/v1</code>
          </div>
        </>
      )
    },
    {
      title: "Endpoints",
      icon: Terminal,
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <span style={{ background: 'var(--accent-blue)', color: '#000', padding: '2px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>GET</span>
              <code style={{ fontWeight: '600' }}>/search</code>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Search for villages by name with optional state filtering.</p>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '8px' }}>
              <strong>Params:</strong> q (string, required), state (string), limit (number)
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <span style={{ background: 'var(--accent-blue)', color: '#000', padding: '2px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>GET</span>
              <code style={{ fontWeight: '600' }}>/states</code>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Retrieve a list of all states in India.</p>
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <span style={{ background: 'var(--accent-blue)', color: '#000', padding: '2px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>GET</span>
              <code style={{ fontWeight: '600' }}>/autocomplete</code>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Fuzzy search optimized for UI dropdowns and address completion.</p>
          </div>
        </div>
      )
    },
    {
      title: "Rate Limiting",
      icon: Shield,
      content: (
        <>
          <p>Requests are rate-limited based on your subscription plan. Response headers include details about your remaining quota.</p>
          <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', padding: '8px', borderBottom: '1px solid var(--border-color)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>X-RateLimit-Limit</span>
              <span>Total requests allowed</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', padding: '8px', borderBottom: '1px solid var(--border-color)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>X-RateLimit-Remaining</span>
              <span>Remaining requests in window</span>
            </div>
          </div>
        </>
      )
    }
  ];

  return (
    <div style={{ padding: '40px', maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ marginBottom: '60px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--accent-blue)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 'bold', marginBottom: '16px' }}>
          <Book size={16} />
          Documentation
        </div>
        <h1 style={{ fontSize: '48px', fontWeight: '700', marginBottom: '16px' }}>API Reference</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '18px', lineHeight: '1.6' }}>
          Integrate the most comprehensive geospatial data for India into your applications.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '40px' }}>
        {sections.map((section, idx) => (
          <div key={idx} className="glass" style={{ padding: '40px', borderRadius: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
              <div style={{ width: '48px', height: '48px', background: 'rgba(255,255,255,0.05)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-blue)' }}>
                <section.icon size={24} />
              </div>
              <h2 style={{ fontSize: '24px', fontWeight: '600' }}>{section.title}</h2>
            </div>
            <div style={{ lineHeight: '1.7', color: 'var(--text-secondary)' }}>
              {section.content}
            </div>
          </div>
        ))}
      </div>

      <div className="glass" style={{ marginTop: '60px', padding: '40px', borderRadius: '24px', background: 'linear-gradient(135deg, rgba(66, 133, 244, 0.1) 0%, rgba(0, 0, 0, 0) 100%)', border: '1px solid rgba(66, 133, 244, 0.2)' }}>
        <h3 style={{ fontSize: '20px', marginBottom: '12px', color: '#fff' }}>Need custom data?</h3>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>We offer enterprise datasets including census demographics and socioeconomic indicators.</p>
        <button style={{ background: '#fff', color: '#000', padding: '12px 24px', borderRadius: '8px', fontWeight: '600', border: 'none', cursor: 'pointer' }}>Contact Enterprise Support</button>
      </div>
    </div>
  );
};

export default APIDocumentation;
