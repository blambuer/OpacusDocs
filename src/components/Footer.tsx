import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Twitter, Github, ExternalLink, Send } from 'lucide-react';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);

  const handleNewsletterSignup = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setIsSubscribed(true);
      setEmail('');
      setTimeout(() => setIsSubscribed(false), 3000);
    }
  };

  return (
    <footer className="py-16 px-6 bg-surface/50 border-t border-op">
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-4 mb-4">
              <img src="/logo3-removebg-preview.png" className="h-8 w-8" alt="OpacusAI" />
              <div>
                <span className="text-lg font-semibold text-text">OpacusAI</span>
                <div className="text-sm text-muted -mt-1">Your Data. Your Identity. Your Value.</div>
              </div>
            </div>
            <p className="text-muted mb-6 max-w-md">
              The first AI-powered digital twin and data monetization platform.
            </p>
            
            {/* Newsletter */}
            <div className="mb-6">
              <h4 className="text-text font-semibold mb-3">Stay Updated</h4>
              <form onSubmit={handleNewsletterSignup} className="flex gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="flex-1 bg-surface border border-op rounded-lg px-3 py-2 text-text placeholder-muted text-sm focus:outline-none focus:ring-2 focus:ring-primary-1"
                />
                <button
                  type="submit"
                  disabled={isSubscribed}
                  className="bg-gradient-to-r from-primary-1 to-primary-2 disabled:opacity-50 text-white px-4 py-2 rounded-lg transition-all hover-glow"
                >
                  {isSubscribed ? '✓' : <Send className="h-4 w-4" />}
                </button>
              </form>
              {isSubscribed && (
                <p className="text-green-400 text-xs mt-2">Thanks for subscribing!</p>
              )}
            </div>

            {/* Social Links */}
            <div className="flex gap-4">
              <a
                href="https://x.com/OpacusAI"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-surface hover:bg-primary-1/10 text-muted hover:text-text p-2 rounded-lg transition-colors border border-op"
              >
                <Twitter className="h-5 w-5" />
              </a>
              <a
                href="https://github.com/opacus-ai"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-surface hover:bg-primary-1/10 text-muted hover:text-text p-2 rounded-lg transition-colors border border-op"
              >
                <Github className="h-5 w-5" />
              </a>
              <a
                href="mailto:hello@opacus.xyz"
                className="bg-surface hover:bg-primary-1/10 text-muted hover:text-text p-2 rounded-lg transition-colors border border-op"
              >
                <Mail className="h-5 w-5" />
              </a>
            </div>
          </div>
          
          {/* Platform Links */}
          <div>
            <h4 className="font-semibold text-text mb-4">Platform</h4>
            <div className="space-y-3">
              <Link to="/dashboard" className="block text-muted hover:text-text transition-colors">Dashboard</Link>
              <Link to="/udid" className="block text-muted hover:text-text transition-colors">Opacus Key</Link>
              <Link to="/data-pool" className="block text-muted hover:text-text transition-colors">Opacus Vault</Link>
              <Link to="/marketplace" className="block text-muted hover:text-text transition-colors">Opacus Exchange</Link>
              <Link to="/digital-twin" className="block text-muted hover:text-text transition-colors">Opacus Echo</Link>
              <Link to="/integrations" className="block text-muted hover:text-text transition-colors">Opacus Link</Link>
            </div>
          </div>
          
          {/* Resources */}
          <div>
            <h4 className="font-semibold text-text mb-4">Resources</h4>
            <div className="space-y-3">
              <Link to="/docs" className="block text-muted hover:text-text transition-colors">Opacus Codex</Link>
              <Link to="/faq" className="block text-muted hover:text-text transition-colors">FAQ</Link>
              <a
                href="https://0g.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center text-muted hover:text-text transition-colors"
              >
                0G Labs
                <ExternalLink className="h-3 w-3 ml-1" />
              </a>
              <a
                href="https://chainscan-galileo.0g.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center text-muted hover:text-text transition-colors"
              >
                0G Explorer
                <ExternalLink className="h-3 w-3 ml-1" />
              </a>
            </div>
          </div>
        </div>
        
        {/* Bottom */}
        <div className="border-t border-op mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-muted text-sm">
              © 2024 Opacus Cloud. Built on 0G Labs infrastructure.
            </p>
            <div className="flex gap-6 text-sm">
              <Link to="/privacy" className="text-muted hover:text-text transition-colors">Privacy Policy</Link>
              <Link to="/terms" className="text-muted hover:text-text transition-colors">Terms of Service</Link>
              <Link to="/disclaimer" className="text-muted hover:text-text transition-colors">Disclaimer</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}