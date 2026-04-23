import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Key,
  Search,
  BookOpen,
  BarChart3,
  Users,
  CheckCircle2,
  ShieldCheck,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Terminal
} from 'lucide-react';

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const links = [
    { name: 'Usage', icon: LayoutDashboard, path: '/portal/usage' },
    { name: 'API Keys', icon: Key, path: '/portal/api-keys' },
    { name: 'API Explorer', icon: Terminal, path: '/portal/search' },
    { name: 'API Docs', icon: BookOpen, path: '/portal/api-docs' },
  ];

  return (
    <div className="sidebar" style={{
      width: '240px',
      height: '100vh',
      background: 'var(--bg-color)',
      borderRight: '1px solid var(--border-color)',
      padding: '24px 16px',
      display: 'flex',
      flexDirection: 'column',
      position: 'fixed'
    }}>
      <div className="logo" style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        marginBottom: '40px',
        padding: '0 8px'
      }}>
        <div style={{
          width: '32px',
          height: '32px',
          background: '#fff',
          color: '#000',
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: '900',
          fontSize: '20px'
        }}>A</div>
        <div>
          <div style={{ fontWeight: '600', fontSize: '14px' }}>AIVA</div>
          <div style={{ fontSize: '10px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>
            B2B Portal
          </div>
        </div>
      </div>

      <div className="nav-group" style={{ flex: 1 }}>
        <div style={{ fontSize: '10px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px', padding: '0 8px' }}>
          Account
        </div>
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px 8px',
              borderRadius: '8px',
              color: isActive ? '#fff' : 'var(--text-secondary)',
              textDecoration: 'none',
              fontSize: '14px',
              marginBottom: '4px',
              background: isActive ? 'rgba(255,255,255,0.05)' : 'transparent'
            })}
          >
            <link.icon size={18} />
            {link.name}
          </NavLink>
        ))}
      </div>

      <div className="footer-nav" style={{ paddingTop: '24px', borderTop: '1px solid var(--border-color)' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '12px 8px',
          color: 'var(--accent-green)',
          fontSize: '12px',
          marginBottom: '16px'
        }}>
          <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent-green)' }} />
          All systems operational
        </div>

        <button
          onClick={() => {
            localStorage.removeItem('token');
            navigate('/login');
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px 8px',
            color: 'var(--text-secondary)',
            fontSize: '14px',
            width: '100%',
            textAlign: 'left'
          }}>
          <LogOut size={18} />
          Sign out
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
