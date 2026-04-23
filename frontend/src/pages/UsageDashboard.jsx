import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  TrendingUp, 
  Clock, 
  Database,
  RefreshCcw
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';
import { portal } from '../api';

const StatCard = ({ title, value, subtext, icon: Icon, trend, loading }) => (
  <div className="glass" style={{ padding: '24px', borderRadius: '12px', flex: 1, position: 'relative', overflow: 'hidden' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '24px' }}>
      <Icon size={14} /> {title}
    </div>
    <div style={{ fontSize: '32px', fontWeight: '600', marginBottom: '8px' }}>
      {loading ? '...' : value}
    </div>
    {subtext && (
      <div style={{ fontSize: '12px', color: trend?.positive ? 'var(--accent-green)' : 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
        {trend?.icon && <trend.icon size={12} />}
        {subtext}
      </div>
    )}
    <Icon size={80} style={{ position: 'absolute', right: '-10px', bottom: '-10px', opacity: 0.03 }} />
  </div>
);

const UsageDashboard = () => {
  const [stats, setStats] = useState(null);
  const [keys, setKeys] = useState([]);
  const [selectedKeyId, setSelectedKeyId] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchKeys = async () => {
    try {
      const res = await portal.getAPIKeys();
      const activeKeys = res.data.filter(k => k.is_active);
      setKeys(res.data);
      if (activeKeys.length > 0 && !selectedKeyId) {
        setSelectedKeyId(activeKeys[0].id);
        fetchStats(activeKeys[0].id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchStats = async (keyId = selectedKeyId) => {
    if (!keyId) {
      setStats({
        today: 0,
        thisMonth: 0,
        avgLatency: 0,
        cacheHitRate: 0,
        trend: [],
        limits: { daily: 0, monthly: 0 }
      });
      setLoading(false);
      return;
    }
    setRefreshing(true);
    try {
      const res = await portal.getUsage(keyId);
      setStats(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchKeys();
    fetchStats('');

    // Set up auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchStats();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const handleKeyChange = (e) => {
    const newKeyId = e.target.value;
    setSelectedKeyId(newKeyId);
    fetchStats(newKeyId);
  };

  const chartData = stats?.trend?.length > 0 ? stats.trend : [
    { date: 'No Data', count: 0 }
  ];

  return (
    <div>
      <div style={{ marginBottom: '40px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <h1 style={{ fontSize: '28px' }}>Usage</h1>
            {stats?.plan && (
              <span style={{ 
                fontSize: '10px', 
                background: stats.plan === 'pro' ? '#ec489922' : stats.plan === 'premium' ? '#3b82f622' : '#333', 
                color: stats.plan === 'pro' ? '#ec4899' : stats.plan === 'premium' ? '#3b82f6' : 'var(--text-secondary)', 
                padding: '2px 8px', 
                borderRadius: '4px', 
                textTransform: 'uppercase', 
                border: `1px solid ${stats.plan === 'pro' ? '#ec489944' : stats.plan === 'premium' ? '#3b82f644' : '#444'}` 
              }}>
                {stats.plan}
              </span>
            )}
          </div>
            Last updated: {new Date().toLocaleTimeString()}
          </div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <select 
              value={selectedKeyId}
              onChange={handleKeyChange}
              style={{ 
                background: '#0a0a0a', 
                border: '1px solid var(--border-color)', 
                borderRadius: '8px', 
                padding: '8px 12px', 
                color: '#fff', 
                fontSize: '13px',
                outline: 'none'
              }}
            >
              <option value="">Select API Key</option>
              {keys.filter(k => k.is_active).length > 0 && (
                <option value="all">All API Keys</option>
              )}
              {keys.filter(k => k.is_active).map((k, idx) => (
                <option key={k.id} value={k.id}>{k.name || `Key ${idx + 1}`} ({k.api_key.substring(0, 8)}...)</option>
              ))}
            </select>
            <button 
              onClick={() => fetchStats()}
              disabled={refreshing}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px', 
              fontSize: '12px', 
              color: '#fff', 
              background: 'rgba(255,255,255,0.05)', 
              border: '1px solid var(--border-color)', 
              padding: '8px 16px', 
              borderRadius: '8px',
              cursor: 'pointer',
              transition: '0.2s'
            }}
            onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
            onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
          >
            <RefreshCcw size={14} className={refreshing ? 'spin' : ''} />
            {refreshing ? 'Refreshing...' : 'Refresh Metrics'}
          </button>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
          Track consumption against your plan limits. All counts reset daily / monthly at 00:00 IST.
        </p>
      </div>

      <div style={{ display: 'flex', gap: '24px', marginBottom: '40px' }}>
        <StatCard 
          title="Today" 
          value={stats?.today?.toLocaleString() || '0'} 
          subtext="" 
          icon={Zap} 
          trend={{ positive: true, icon: TrendingUp }}
          loading={loading}
        />
        <StatCard 
          title="This Month" 
          value={stats?.thisMonth?.toLocaleString() || '0'} 
          subtext="" 
          icon={TrendingUp}
          loading={loading}
        />
        <StatCard 
          title="Avg Latency" 
          value={`${stats?.avgLatency || 0}ms`} 
          subtext="Last 24h performance" 
          icon={Clock}
          loading={loading}
        />
        <StatCard 
          title="Cache Hit Rate" 
          value={stats?.cacheHitRate !== undefined ? `${stats.cacheHitRate}%` : '0%'} 
          subtext="redis - geo queries" 
          icon={Database} 
          trend={{ positive: true, icon: TrendingUp }}
          loading={loading}
        />
      </div>

      <div style={{ display: 'flex', gap: '24px', marginBottom: '40px' }}>
         <div className="glass" style={{ flex: 1, padding: '24px', borderRadius: '12px' }}>
           <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '32px' }}>
             <span style={{ fontSize: '14px', fontWeight: '600' }}>Daily Quota</span>
             <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Resets in 14h 22m</span>
           </div>
            <div style={{ fontSize: '28px', fontWeight: '600', marginBottom: '16px' }}>
              {(stats?.today || 0).toLocaleString()} <span style={{ color: 'var(--text-secondary)', fontSize: '14px', fontWeight: '400' }}>/ {(stats?.limits?.daily || 100).toLocaleString()}</span>
            </div>
            <div style={{ height: '8px', background: '#1a1a1a', borderRadius: '4px', overflow: 'hidden', marginBottom: '12px' }}>
              <div style={{ width: `${((stats?.today || 0) / (stats?.limits?.daily || 100)) * 100}%`, height: '100%', background: '#fff' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-secondary)' }}>
              <span>{Math.round(((stats?.today || 0) / (stats?.limits?.daily || 100)) * 100)}% used</span>
              <span>{( (stats?.limits?.daily || 100) - (stats?.today || 0)).toLocaleString()} remaining</span>
            </div>
         </div>

         <div className="glass" style={{ flex: 1, padding: '24px', borderRadius: '12px' }}>
           <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '32px' }}>
             <span style={{ fontSize: '14px', fontWeight: '600' }}>Monthly Quota</span>
             <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Resets in 21d</span>
           </div>
            <div style={{ fontSize: '28px', fontWeight: '600', marginBottom: '16px' }}>
              {(stats?.thisMonth || 0).toLocaleString()} <span style={{ color: 'var(--text-secondary)', fontSize: '14px', fontWeight: '400' }}>/ {(stats?.limits?.monthly || 3000).toLocaleString()}</span>
            </div>
            <div style={{ height: '8px', background: '#1a1a1a', borderRadius: '4px', overflow: 'hidden', marginBottom: '12px' }}>
              <div style={{ width: `${((stats?.thisMonth || 0) / (stats?.limits?.monthly || 3000)) * 100}%`, height: '100%', background: '#333' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-secondary)' }}>
              <span>{Math.round(((stats?.thisMonth || 0) / (stats?.limits?.monthly || 3000)) * 100)}% used</span>
              <span>{( (stats?.limits?.monthly || 3000) - (stats?.thisMonth || 0)).toLocaleString()} remaining</span>
            </div>
         </div>
      </div>

      <div style={{ display: 'flex', gap: '24px', marginBottom: '40px' }}>
        <div className="glass" style={{ flex: 1.5, padding: '24px', borderRadius: '12px' }}>
          <h3 style={{ fontSize: '14px', marginBottom: '20px', color: 'var(--text-secondary)' }}>Request Volume · 24h</h3>
          <div style={{ height: '220px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#444', fontSize: 9 }}
                  tickFormatter={(val) => new Date(val).toLocaleTimeString([], { hour: '2-digit' })}
                />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ background: '#0a0a0a', border: '1px solid #333', borderRadius: '8px', fontSize: '11px' }}
                  itemStyle={{ color: '#fff' }}
                  labelFormatter={(val) => new Date(val).toLocaleString()}
                />
                <Line 
                  type="monotone" 
                  dataKey="count" 
                  stroke="#fff" 
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, fill: '#fff' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass" style={{ flex: 1, padding: '24px', borderRadius: '12px' }}>
          <h3 style={{ fontSize: '14px', marginBottom: '20px', color: 'var(--text-secondary)' }}>Latency Trend · 24h (ms)</h3>
          <div style={{ height: '220px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#444', fontSize: 9 }}
                  tickFormatter={(val) => new Date(val).toLocaleTimeString([], { hour: '2-digit' })}
                />
                <YAxis hide domain={['auto', 'auto']} />
                <Tooltip 
                  contentStyle={{ background: '#0a0a0a', border: '1px solid #333', borderRadius: '8px', fontSize: '11px' }}
                  itemStyle={{ color: '#3b82f6' }}
                  labelFormatter={(val) => new Date(val).toLocaleString()}
                />
                <Line 
                  type="monotone" 
                  dataKey="latency" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UsageDashboard;
