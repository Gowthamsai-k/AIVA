import React from 'react';
import Sidebar from './Sidebar';
import { Search, Bell, User } from 'lucide-react';

const Layout = ({ children }) => {
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : { email: 'User' };
  const initial = user.email.charAt(0).toUpperCase();

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <div style={{ flex: 1, marginLeft: '240px', padding: '0 0 40px 0' }}>
        <header style={{
          height: '64px',
          padding: '0 40px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid var(--border-color)',
          background: 'rgba(5, 5, 5, 0.8)',
          backdropFilter: 'blur(8px)',
          position: 'sticky',
          top: 0,
          zIndex: 10
        }}>
          <div className="breadcrumb" style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
            PORTAL <span style={{ margin: '0 8px' }}>&gt;</span> <span style={{ color: '#fff' }}>Usage</span>
          </div>
          
          <div className="header-actions" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>

             

             
             <div style={{ 
               display: 'flex', 
               alignItems: 'center', 
               gap: '8px', 
               background: 'var(--surface-color)', 
               padding: '4px 12px 4px 4px', 
               borderRadius: '20px',
               border: '1px solid var(--border-color)'
             }}>
               <div style={{ 
                 width: '24px', 
                 height: '24px', 
                 background: '#333', 
                 borderRadius: '50%',
                 display: 'flex',
                 alignItems: 'center',
                 justifyContent: 'center',
                 fontSize: '10px'
               }}>{initial}</div>
               <span style={{ fontSize: '12px', fontWeight: '500' }}>{user.email}</span>
             </div>
          </div>
        </header>

        <main style={{ padding: '40px' }}>
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
