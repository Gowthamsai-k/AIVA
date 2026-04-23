import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';

import Login from './pages/Login';
import UsageDashboard from './pages/UsageDashboard';
import APIKeys from './pages/APIKeys';
import VillageSearch from './pages/VillageSearch';
import APIDocumentation from './pages/APIDocumentation';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        {/* Portal Routes */}
        <Route path="/portal/*" element={
          <Layout>
            <Routes>
              <Route path="usage" element={<UsageDashboard />} />
              <Route path="api-keys" element={<APIKeys />} />
              <Route path="search" element={<VillageSearch />} />
              <Route path="api-docs" element={<APIDocumentation />} />
              <Route path="*" element={<Navigate to="/portal/usage" replace />} />
            </Routes>
          </Layout>
        } />

        <Route path="/" element={<Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
