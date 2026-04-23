import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Copy, 
  Eye, 
  MoreHorizontal,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import { portal } from '../api';

const APIKeyCard = ({ name, status, apiKey, secret, created, lastUsed, usage, plan, onRevoke }) => (
  <div className="glass" style={{ padding: '24px', borderRadius: '12px', marginBottom: '24px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: '600' }}>{name || "API Key"}</h3>
        <span style={{ 
          fontSize: '10px', 
          background: status === 'ACTIVE' ? '#10b98122' : '#ef444422', 
          color: status === 'ACTIVE' ? 'var(--accent-green)' : 'var(--accent-red)', 
          padding: '2px 8px', 
          borderRadius: '40px', 
          textTransform: 'uppercase', 
          fontWeight: 'bold',
          display: 'flex',
          alignItems: 'center',
          gap: '4px'
        }}>
          <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'currentColor' }} />
          {status}
        </span>
        {status === 'ACTIVE' && (
          <span style={{ 
            fontSize: '10px', 
            background: plan === 'pro' ? 'rgba(236, 72, 153, 0.1)' : 'rgba(255,255,255,0.05)', 
            color: plan === 'pro' ? '#ec4899' : 'var(--text-secondary)', 
            padding: '2px 8px', 
            borderRadius: '40px', 
            textTransform: 'uppercase', 
            fontWeight: 'bold',
            border: `1px solid ${plan === 'pro' ? '#ec489933' : 'var(--border-color)'}`
          }}>
            {plan || 'free'}
          </span>
        )}
      </div>
      {status === 'ACTIVE' && (
        <button 
          onClick={onRevoke}
          style={{ 
            color: 'var(--accent-red)', 
            fontSize: '12px', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '6px',
            padding: '6px 12px',
            border: '1px solid var(--accent-red)',
            borderRadius: '6px'
          }}
        >
          <Trash2 size={14} /> Delete
        </button>
      )}
    </div>

    <div style={{ display: 'grid', gap: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '40px' }}>
        <div style={{ width: '80px', fontSize: '10px', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>API Key</div>
        <div style={{ 
          flex: 1, 
          background: '#0a0a0a', 
          border: '1px solid var(--border-color)', 
          padding: '10px 16px', 
          borderRadius: '6px', 
          fontSize: '13px', 
          fontFamily: 'monospace',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          {apiKey}
          <button style={{ color: 'var(--text-secondary)' }}><Copy size={14} /></button>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '40px' }}>
        <div style={{ width: '80px', fontSize: '10px', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Secret</div>
        <div style={{ 
          flex: 1, 
          background: '#0a0a0a', 
          border: '1px solid var(--border-color)', 
          padding: '10px 16px', 
          borderRadius: '6px', 
          fontSize: '13px', 
          fontFamily: 'monospace',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          {secret || '••••••••••••••••••••'}
          <div style={{ display: 'flex', gap: '12px', color: 'var(--text-secondary)' }}>
            <button><Eye size={14} /></button>
            <button><Copy size={14} /></button>
          </div>
        </div>
      </div>
    </div>

    <div style={{ marginTop: '24px', display: 'flex', gap: '40px', fontSize: '12px', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
      <div>Created <span style={{ color: '#fff', marginLeft: '4px' }}>{new Date(created).toLocaleDateString()}</span></div>
      <div>Last used <span style={{ color: '#fff', marginLeft: '4px' }}>{lastUsed || 'Never'}</span></div>
      <div><span style={{ color: '#fff' }}>{usage || 0}</span> req / 7d</div>
    </div>
  </div>
);

const APIKeys = () => {
  const [keys, setKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('free');
  const [keyName, setKeyName] = useState('');
  const [creating, setCreating] = useState(false);

  const fetchKeys = () => {
    portal.getAPIKeys()
      .then(res => {
        setKeys(res.data);
        setLoading(false);
      })
      .catch(err => console.error(err));
  };

  useEffect(() => {
    fetchKeys();
  }, []);

  const handleCreate = () => {
    setCreating(true);
    portal.createAPIKey(selectedPlan, keyName)
      .then(() => {
        fetchKeys();
        setShowModal(false);
        setKeyName('');
      })
      .catch(err => alert(err.response?.data?.error || err.response?.data?.message || 'Failed to create API key'))
      .finally(() => setCreating(false));
  };

  const handleRevoke = (id) => {
    portal.revokeAPIKey(id).then(() => fetchKeys());
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '40px' }}>
        <div>
          <h1 style={{ fontSize: '28px', marginBottom: '8px' }}>API Keys</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
            Generate, rotate and revoke keys. Pass <code style={{ background: '#1a1a1a', padding: '2px 6px', borderRadius: '4px' }}>X-API-Key</code> header with every request.
          </p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          style={{ background: '#fff', color: '#000', padding: '10px 16px', borderRadius: '8px', fontWeight: '600', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <Plus size={18} /> New API Key
        </button>
      </div>

      {keys.filter(k => k.is_active).length > 0 ? keys.filter(k => k.is_active).map((k, idx) => (
        <APIKeyCard 
          key={k.id}
          name={k.name}
          status="ACTIVE"
          apiKey={k.api_key}
          created={k.created_at}
          plan={k.plan}
          usage={0}
          onRevoke={() => handleRevoke(k.id)}
        />
      )) : (
        <div style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '40px' }}>
          No API keys found. Create one to get started.
        </div>
      )}

      {/* Plan Selection Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="glass" style={{ width: '400px', padding: '32px', borderRadius: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '20px' }}>Create API Key</h2>
              <button onClick={() => setShowModal(false)} style={{ color: 'var(--text-secondary)' }}><XCircle size={20} /></button>
            </div>
            
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '24px' }}>
              Select a plan for this workspace. Free plan limits you to 1 active key. Pro allows up to 5 keys.
            </p>

            <div style={{ marginBottom: '24px' }}>
              <label style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '8px', display: 'block', fontWeight: '700' }}>Key Name</label>
              <input 
                value={keyName}
                onChange={(e) => setKeyName(e.target.value)}
                placeholder="e.g. Production Backend"
                style={{ width: '100%', background: '#0a0a0a', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '12px', color: '#fff' }}
              />
            </div>

            <div style={{ display: 'grid', gap: '16px', marginBottom: '32px' }}>
              <button 
                onClick={() => setSelectedPlan('free')}
                style={{ padding: '16px', borderRadius: '8px', border: `1px solid ${selectedPlan === 'free' ? 'var(--accent-green)' : 'var(--border-color)'}`, background: selectedPlan === 'free' ? 'rgba(16, 185, 129, 0.1)' : '#0a0a0a', textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
              >
                <div>
                  <div style={{ fontSize: '14px', fontWeight: '600', marginBottom: '4px', color: selectedPlan === 'free' ? 'var(--accent-green)' : '#fff' }}>Free Plan</div>
                  <div style={{ fontSize: '12px', color: selectedPlan === 'free' ? 'var(--accent-green)' : 'var(--text-secondary)', opacity: selectedPlan === 'free' ? 0.8 : 1 }}>1 Active Key Limit</div>
                </div>
                {selectedPlan === 'free' && <CheckCircle2 size={18} color="var(--accent-green)" />}
              </button>

              <button 
                onClick={() => setSelectedPlan('pro')}
                style={{ padding: '16px', borderRadius: '8px', border: `1px solid ${selectedPlan === 'pro' ? '#ec4899' : 'var(--border-color)'}`, background: selectedPlan === 'pro' ? 'rgba(236, 72, 153, 0.1)' : '#0a0a0a', textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
              >
                <div>
                  <div style={{ fontSize: '14px', fontWeight: '600', marginBottom: '4px', color: selectedPlan === 'pro' ? '#ec4899' : '#fff' }}>Pro Plan</div>
                  <div style={{ fontSize: '12px', color: selectedPlan === 'pro' ? '#ec4899' : 'var(--text-secondary)', opacity: selectedPlan === 'pro' ? 0.8 : 1 }}>5 Active Keys Limit</div>
                </div>
                {selectedPlan === 'pro' && <CheckCircle2 size={18} color="#ec4899" />}
              </button>
            </div>

            <button 
              onClick={handleCreate}
              disabled={creating}
              style={{ width: '100%', padding: '12px', background: '#fff', color: '#000', borderRadius: '8px', fontWeight: '600', fontSize: '14px' }}
            >
              {creating ? 'Creating...' : 'Create Key & Apply Plan'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default APIKeys;
