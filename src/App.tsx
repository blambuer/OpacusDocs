import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import SidebarNavigation from './components/SidebarNavigation';
import NotificationContainer from './components/NotificationContainer';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import Marketplace from './pages/Marketplace';
import DataPool from './pages/DataPool';
import UDID from './pages/UDID';
import Integrations from './pages/Integrations';
import DigitalTwin from './pages/DigitalTwin';
import AgentDetail from './pages/AgentDetail';
import Docs from './pages/Docs';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import Disclaimer from './pages/Disclaimer';
import FAQ from './pages/FAQ';
import LegalDisclaimer from './pages/LegalDisclaimer';
import { useWallet } from './hooks/useWallet';

function App() {
  const { isConnected, address, connect, disconnect } = useWallet();

  return (
    <Router>
      <div className="min-h-screen">
        <Navbar 
          isConnected={isConnected}
          address={address}
          onConnect={connect}
          onDisconnect={disconnect}
        />
        <SidebarNavigation isConnected={isConnected} />
        <NotificationContainer />
        
        <Routes>
          <Route path="/" element={<Landing />} />
         <Route 
           path="/app" 
           element={isConnected ? <Dashboard /> : <Navigate to="/dashboard" />}
         />
          <Route 
            path="/dashboard" 
            element={isConnected ? <Dashboard /> : <Navigate to="/" />}
          />
          <Route 
            path="/marketplace" 
            element={isConnected ? <Marketplace /> : <Navigate to="/" />}
          />
          <Route 
            path="/data-pool" 
            element={isConnected ? <DataPool /> : <Navigate to="/" />}
          />
          <Route 
            path="/udid" 
            element={isConnected ? <UDID /> : <Navigate to="/" />}
          />
          <Route 
            path="/integrations" 
            element={isConnected ? <Integrations /> : <Navigate to="/" />}
          />
          <Route 
            path="/digital-twin" 
            element={isConnected ? <DigitalTwin /> : <Navigate to="/" />}
          />
          <Route 
            path="/agent/:tokenId" 
            element={<AgentDetail />} 
          />
          <Route path="/docs" element={<Docs />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/disclaimer" element={<Disclaimer />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/legal-disclaimer" element={<LegalDisclaimer />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;