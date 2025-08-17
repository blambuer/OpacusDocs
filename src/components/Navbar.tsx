import React from 'react';
import { Link, useLocation } from 'react-router-dom';

interface NavbarProps {
  isConnected: boolean;
  address: string;
  onConnect: () => void;
  onDisconnect: () => void;
}

export default function Navbar({ isConnected, address, onConnect, onDisconnect }: NavbarProps) {
  const location = useLocation();
  const isHomePage = location.pathname === '/';

  const formatAddress = (addr: string) => {
    if (!addr) return '';
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  return (
    <header className="h-18 bg-surface/60 backdrop-blur-md px-6 flex items-center justify-between fixed top-0 left-0 right-0 z-50 border-b border-op">
      {/* Logo */}
      <Link to="/" className="flex items-center gap-4">
        <img src="/logo3-removebg-preview.png" className="h-8 w-8" alt="OpacusAI" />
        <div>
          <span className="text-lg font-semibold text-text">OpacusAI</span>
          <div className="text-xs text-muted -mt-1">Your Data. Your Identity. Your Value.</div>
        </div>
      </Link>

      {/* Navigation */}
      {!isHomePage && location.pathname !== '/app' && (
        <nav className="hidden md:flex gap-6 text-muted">
          <Link to="/dashboard" className={`nav-item ${location.pathname === '/dashboard' ? 'active' : ''}`}>
            Dashboard
          </Link>
          <Link to="/udid" className={`nav-item ${location.pathname === '/udid' ? 'active' : ''}`}>
            Key
          </Link>
          <Link to="/integrations" className={`nav-item ${location.pathname === '/integrations' ? 'active' : ''}`}>
            Link
          </Link>
          <Link to="/data-pool" className={`nav-item ${location.pathname === '/data-pool' ? 'active' : ''}`}>
            Vault
          </Link>
          <Link to="/marketplace" className={`nav-item ${location.pathname === '/marketplace' ? 'active' : ''}`}>
            Exchange
          </Link>
          <Link to="/digital-twin" className={`nav-item ${location.pathname === '/digital-twin' ? 'active' : ''}`}>
            Echo
          </Link>
        </nav>
      )}

      {/* Header Actions */}
      <div className="flex items-center gap-4">
        {isHomePage || location.pathname === '/app' ? (
          <>
            {isHomePage && (
              <>
                <Link
                  to="/docs"
                  className="text-muted hover:text-text transition-colors font-medium"
                >
                  Codex
                </Link>
                <Link
                 to="/app"
                  className="btn-primary pulse"
                >
                  Launch App
                </Link>
              </>
            )}
            {location.pathname === '/app' && (
              <>
                {isConnected ? (
                  <div className="flex items-center gap-4">
                    <div className="bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full text-sm border border-emerald-500/30">
                      {formatAddress(address)}
                    </div>
                    <button
                      onClick={onDisconnect}
                      className="text-red-400 hover:text-red-300 transition-colors"
                    >
                      Disconnect
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={onConnect}
                    className="btn-primary"
                  >
                    Connect Wallet
                  </button>
                )}
              </>
            )}
          </>
        ) : (
          <>
            {isConnected ? (
              <div className="flex items-center gap-4">
                <div className="bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full text-sm border border-emerald-500/30">
                  {formatAddress(address)}
                </div>
                <button
                  onClick={onDisconnect}
                  className="text-red-400 hover:text-red-300 transition-colors"
                >
                  Disconnect
                </button>
              </div>
            ) : (
              <button
                onClick={onConnect}
                className="btn-primary"
              >
                Connect Wallet
              </button>
            )}
          </>
        )}
      </div>
    </header>
  );
}