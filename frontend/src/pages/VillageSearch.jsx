import React, { useState, useEffect } from 'react';
import { Search, Key, Zap, Globe, Clock, CheckCircle2, AlertCircle, Terminal, MapPin, Database } from 'lucide-react';
import { portal } from '../api';
import API_CONFIG from '../config';

const VillageSearch = () => {
  const [keys, setKeys] = useState([]);
  const [selectedKey, setSelectedKey] = useState('');
  const [endpoint, setEndpoint] = useState('search');
  const [query, setQuery] = useState('Anantapur');
  const [stateId, setStateId] = useState('');
  const [districtId, setDistrictId] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [meta, setMeta] = useState(null);

  const endpoints = [
    { id: 'search', name: 'Village Search', path: '/search', params: ['q', 'limit'] },
    { id: 'states', name: 'List States', path: '/states', params: [] },
    { id: 'districts', name: 'List Districts', path: '/states/:id/districts', params: ['id'] },
    { id: 'subdistricts', name: 'List Sub-Districts', path: '/districts/:id/subdistricts', params: ['id'] },
    { id: 'autocomplete', name: 'Autocomplete', path: '/autocomplete', params: ['q'] },
  ];

  useEffect(() => {
    portal.getAPIKeys()
      .then(res => {
        const activeKeys = res.data.filter(k => k.is_active);
        setKeys(activeKeys);
        if (activeKeys.length > 0) setSelectedKey(activeKeys[0].api_key);
      })
      .catch(err => console.error(err));
  }, []);

  const getUrl = () => {
    const API_BASE_URL = API_CONFIG.FULL_URL;
    let path = endpoints.find(e => e.id === endpoint).path;

    if (endpoint === 'search') return `${API_BASE_URL}${path}?q=${encodeURIComponent(query)}&limit=10`;
    if (endpoint === 'states') return `${API_BASE_URL}${path}`;
    if (endpoint === 'districts') return `${API_BASE_URL}${path.replace(':id', stateId || '{state_id}')}`;
    if (endpoint === 'subdistricts') return `${API_BASE_URL}${path.replace(':id', districtId || '{district_id}')}`;
    if (endpoint === 'autocomplete') return `${API_BASE_URL}${path}?q=${encodeURIComponent(query)}`;
    return `${API_BASE_URL}${path}`;
  };

  const handleExecute = async (e) => {
    e.preventDefault();
    if (!selectedKey) {
      setError("Please select an API Key.");
      return;
    }

    setLoading(true);
    setError(null);
    setResults(null);
    const startTime = Date.now();

    try {
      const url = getUrl();
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'X-API-Key': selectedKey,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || data.error || 'API Request Failed');
      
      setResults(data);
      setMeta({
        requestId: response.headers.get('X-Request-Id'),
        lastUsed: new Date().toLocaleTimeString(),
        responseTime: Date.now() - startTime
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '40px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '700', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          API Playground <Terminal size={28} color="var(--accent-green)" />
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>
          Interactive environment to test all available geospatial endpoints.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '400px 1fr', gap: '40px' }}>
        {/* Control Panel */}
        <div className="glass" style={{ padding: '32px', borderRadius: '24px', border: '1px solid var(--border-color)' }}>
          <form onSubmit={handleExecute}>
            {/* API Key Selection */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '1px', fontWeight: '700' }}>
                <Key size={14} /> API Key
              </label>
              <select
                value={selectedKey}
                onChange={(e) => setSelectedKey(e.target.value)}
                style={{ width: '100%', background: '#0a0a0a', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '14px', color: '#fff', fontSize: '14px' }}
              >
                {keys.map((k, idx) => (
                  <option key={k.id} value={k.api_key}>
                    {k.name || `Key ${idx + 1}`} ({k.api_key.substring(0, 8)}...)
                  </option>
                ))}
              </select>
            </div>

            {/* Endpoint Selection */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '1px', fontWeight: '700' }}>
                <Database size={14} /> Select Endpoint
              </label>
              <select
                value={endpoint}
                onChange={(e) => setEndpoint(e.target.value)}
                style={{ width: '100%', background: '#0a0a0a', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '14px', color: '#fff', fontSize: '14px' }}
              >
                {endpoints.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
            </div>

            {/* Dynamic Inputs */}
            {(endpoint === 'search' || endpoint === 'autocomplete') && (
              <div style={{ marginBottom: '32px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '1px', fontWeight: '700' }}>
                  <Search size={14} /> Search Query
                </label>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  style={{ width: '100%', background: '#0a0a0a', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '14px', color: '#fff' }}
                  placeholder="e.g. Village name"
                />
              </div>
            )}

            {endpoint === 'districts' && (
              <div style={{ marginBottom: '32px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '1px', fontWeight: '700' }}>
                  <MapPin size={14} /> State ID
                </label>
                <input
                  type="number"
                  value={stateId}
                  onChange={(e) => setStateId(e.target.value)}
                  style={{ width: '100%', background: '#0a0a0a', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '14px', color: '#fff' }}
                  placeholder="e.g. 23"
                />
              </div>
            )}

            {endpoint === 'subdistricts' && (
              <div style={{ marginBottom: '32px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '1px', fontWeight: '700' }}>
                  <MapPin size={14} /> District ID
                </label>
                <input
                  type="number"
                  value={districtId}
                  onChange={(e) => setDistrictId(e.target.value)}
                  style={{ width: '100%', background: '#0a0a0a', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '14px', color: '#fff' }}
                  placeholder="e.g. 500"
                />
              </div>
            )}

            {/* Request Preview */}
            <div style={{ marginBottom: '32px', background: 'rgba(0,0,0,0.3)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div style={{ fontSize: '10px', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '1px' }}>Request URL</div>
              <code style={{ fontSize: '11px', color: 'var(--accent-blue)', wordBreak: 'break-all' }}>{getUrl()}</code>
            </div>

            <button
              type="submit"
              disabled={loading || !selectedKey}
              style={{ width: '100%', background: '#fff', color: '#000', padding: '16px', borderRadius: '12px', fontWeight: '700', fontSize: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', transition: '0.2s', cursor: 'pointer' }}
            >
              {loading ? 'Executing...' : 'Run Request'}
            </button>
          </form>
        </div>

        {/* Results Panel */}
        <div>
          {results ? (
            <div className="glass" style={{ borderRadius: '24px', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 32px', borderBottom: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.02)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: 'var(--accent-green)', fontWeight: '700' }}>
                  <CheckCircle2 size={18} /> 200 OK
                </div>
                <div style={{ display: 'flex', gap: '24px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: results.meta?.cache === 'HIT' ? 'var(--accent-green)' : 'var(--text-secondary)' }}>
                    <Database size={14} /> {results.meta?.cache || 'N/A'}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Clock size={14} /> {results.meta?.responseTime}ms</span>
                  <span>{results.count} items</span>
                </div>
              </div>
              <div style={{ padding: '32px', background: '#050505', maxHeight: '600px', overflowY: 'auto' }}>
                <pre style={{ fontSize: '13px', color: '#a1a1aa', margin: 0, fontFamily: "'Fira Code', monospace", lineHeight: '1.6' }}>
                  {JSON.stringify(results, null, 2)}
                </pre>
              </div>
            </div>
          ) : (
            <div style={{ height: '100%', minHeight: '500px', border: '2px dashed var(--border-color)', borderRadius: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', gap: '16px' }}>
              <Terminal size={48} opacity={0.2} />
              <div style={{ fontSize: '16px' }}>Execution results will appear here</div>
            </div>
          )}

          {meta && !error && (
            <div style={{ marginTop: '24px', display: 'flex', gap: '24px', padding: '16px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
              <div>
                <div style={{ fontSize: '10px', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '4px' }}>Request ID</div>
                <div style={{ fontSize: '12px', fontFamily: 'monospace', color: 'var(--accent-blue)' }}>{meta.requestId}</div>
              </div>
              <div>
                <div style={{ fontSize: '10px', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '4px' }}>Executed At</div>
                <div style={{ fontSize: '12px', color: '#fff' }}>{meta.lastUsed}</div>
              </div>
              <div>
                <div style={{ fontSize: '10px', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '4px' }}>Response Time</div>
                <div style={{ fontSize: '12px', color: 'var(--accent-green)' }}>{meta.responseTime}ms</div>
              </div>
            </div>
          )}

          {error && (
            <div style={{ marginTop: '24px', padding: '20px', background: '#ef444411', border: '1px solid #ef444433', borderRadius: '16px', display: 'flex', gap: '16px', color: '#ef4444' }}>
              <AlertCircle size={20} />
              <div>
                <div style={{ fontWeight: '700', marginBottom: '4px' }}>Request Failed</div>
                <div style={{ fontSize: '14px' }}>{error}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VillageSearch;
