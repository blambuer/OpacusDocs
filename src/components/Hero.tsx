import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Shield, Database, Award } from 'lucide-react';
import { useWallet } from '../hooks/useWallet';
import { useOGIntegration } from '../hooks/useOGIntegration';
import { useNotifications } from '../hooks/useNotifications';

export default function Hero() {
  const { isConnected, connect } = useWallet();
  const { createUDID, userStats } = useOGIntegration();
  const { showInfo, showSuccess, showError } = useNotifications();
  const [isCreatingKey, setIsCreatingKey] = useState(false);

  const handleCreateKey = async () => {
    if (!isConnected) {
      showInfo('Wallet Required', 'Please connect your wallet first to create Opacus Key...');
      await connect();
      return;
    }

    if (userStats?.udidExists) {
      showInfo('Key Already Exists', `You already have an Opacus Key: ${userStats.udid.slice(0, 10)}...`);
      return;
    }

    setIsCreatingKey(true);
    try {
      await createUDID();
    } catch (error) {
      console.error('Failed to create Opacus Key:', error);
    } finally {
      setIsCreatingKey(false);
    }
  };

  return (
    <div className="hero-bg min-h-screen flex items-center justify-center px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center">
          {/* Main Heading */}
          <h1 className="text-5xl md:text-7xl font-bold text-text mb-6 leading-tight">
            Own your data.
            <br />
            <span className="gradient-text">Power your digital identity.</span>
          </h1>
          
          {/* Subheading */}
          <p className="text-xl md:text-2xl text-muted mb-8 max-w-3xl mx-auto leading-relaxed">
            Encrypt, tokenize and monetize your digital profile with Opacus Shards.
          </p>
          
          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <button
              onClick={handleCreateKey}
              disabled={isCreatingKey}
              className="btn-primary pulse inline-flex items-center text-lg px-8 py-4 disabled:opacity-50"
              aria-label="Create Opacus Key - requires MetaMask and 0G Chain network"
            >
              <Shield className="mr-3 h-6 w-6" />
              {isCreatingKey ? 'Creating Key...' : 'Create Opacus Key'}
            </button>
            <Link
              to="/docs"
              className="btn-secondary inline-flex items-center text-lg px-8 py-4"
            >
              Explore Opacus Codex
              <ArrowRight className="ml-3 h-6 w-6" />
            </Link>
          </div>

          {/* Hero Visual Elements */}
          <div className="relative">
            {/* Floating Shard */}
            <div className="absolute top-1/2 left-1/4 transform -translate-x-1/2 -translate-y-1/2 animate-float">
              <div className="w-16 h-16 opacus-gradient rounded-lg flex items-center justify-center animate-glow">
                <Award className="h-8 w-8 text-white" />
              </div>
            </div>
            
            {/* Floating Echo */}
            <div className="absolute top-1/3 right-1/4 transform translate-x-1/2 -translate-y-1/2 animate-float" style={{ animationDelay: '2s' }}>
              <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full flex items-center justify-center animate-glow">
                <Sparkles className="h-6 w-6 text-white" />
              </div>
            </div>

            {/* Central Avatar/Echo */}
            <div className="mx-auto w-32 h-32 bg-gradient-to-r from-primary-1 via-primary-2 to-accent rounded-full flex items-center justify-center animate-float animate-glow">
              <div className="w-24 h-24 bg-surface rounded-full flex items-center justify-center">
                <Database className="h-12 w-12 text-primary" />
              </div>
            </div>
          </div>

          {/* Helper Text */}
          <p className="text-sm text-muted mt-8 max-w-md mx-auto">
            This action requires MetaMask and 0G Chain network. Switch network if needed.
          </p>
        </div>
      </div>
    </div>
  );
}