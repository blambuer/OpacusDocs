import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Lock, Eye, Database, UserCheck, AlertTriangle } from 'lucide-react';

export default function Privacy() {
  return (
    <div className="min-h-screen pt-24 pb-8 px-6 lg:pl-64">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-3 rounded-lg mr-4">
              <Shield className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Privacy Policy</h1>
              <p className="text-gray-400">Last updated: January 20, 2024</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="glass-morphism rounded-2xl p-8 space-y-8">
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">1. Introduction</h2>
            <p className="text-gray-300 leading-relaxed">
              Opacus ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our AI-powered digital twin and data monetization platform built on 0G Labs infrastructure.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">2. Information We Collect</h2>
            <div className="space-y-4">
              <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-blue-400 mb-2">Personal Information</h3>
                <ul className="text-gray-300 space-y-1 text-sm">
                  <li>• Wallet addresses and blockchain transaction data</li>
                  <li>• Social media data (with your explicit consent)</li>
                  <li>• E-commerce transaction history (anonymized)</li>
                  <li>• Health and fitness data (encrypted)</li>
                  <li>• Location data (anonymized and aggregated)</li>
                </ul>
              </div>
              <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-purple-400 mb-2">Technical Information</h3>
                <ul className="text-gray-300 space-y-1 text-sm">
                  <li>• IP addresses and device identifiers</li>
                  <li>• Browser type and version</li>
                  <li>• Usage patterns and platform interactions</li>
                  <li>• 0G Chain transaction hashes and smart contract interactions</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">3. How We Use Your Information</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-white/5 rounded-lg p-4">
                <h3 className="text-white font-medium mb-2">Platform Operations</h3>
                <ul className="text-gray-400 text-sm space-y-1">
                  <li>• Create and maintain your digital twin</li>
                  <li>• Process data monetization transactions</li>
                  <li>• Provide AI-powered insights and recommendations</li>
                </ul>
              </div>
              <div className="bg-white/5 rounded-lg p-4">
                <h3 className="text-white font-medium mb-2">Security & Compliance</h3>
                <ul className="text-gray-400 text-sm space-y-1">
                  <li>• Fraud prevention and security monitoring</li>
                  <li>• Compliance with legal obligations</li>
                  <li>• Platform improvement and optimization</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">4. Data Protection & Encryption</h2>
            <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-lg p-6">
              <div className="flex items-start">
                <Lock className="h-6 w-6 text-green-400 mr-3 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-green-400 font-semibold mb-2">Advanced Security Measures</h3>
                  <ul className="text-green-300 text-sm space-y-1">
                    <li>• AES-256 encryption for all stored data</li>
                    <li>• Zero-knowledge proofs for data verification</li>
                    <li>• Decentralized storage on 0G Storage network</li>
                    <li>• Smart contract-based access controls</li>
                    <li>• End-to-end encryption for data transmission</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">5. Data Sharing & Third Parties</h2>
            <p className="text-gray-300 mb-4">
              We do not sell your personal data. We may share anonymized, aggregated data in the following circumstances:
            </p>
            <div className="space-y-3">
              <div className="flex items-start">
                <UserCheck className="h-5 w-5 text-blue-400 mr-2 flex-shrink-0 mt-1" />
                <div>
                  <span className="text-white font-medium">Data Marketplace:</span>
                  <span className="text-gray-300 ml-2">Only with your explicit consent and through secure, time-limited access tokens</span>
                </div>
              </div>
              <div className="flex items-start">
                <Database className="h-5 w-5 text-purple-400 mr-2 flex-shrink-0 mt-1" />
                <div>
                  <span className="text-white font-medium">Data Pools:</span>
                  <span className="text-gray-300 ml-2">Anonymized contributions to collaborative research datasets</span>
                </div>
              </div>
              <div className="flex items-start">
                <Shield className="h-5 w-5 text-green-400 mr-2 flex-shrink-0 mt-1" />
                <div>
                  <span className="text-white font-medium">Legal Requirements:</span>
                  <span className="text-gray-300 ml-2">When required by law or to protect our rights and users</span>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">6. Your Rights & Controls</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-white/5 rounded-lg p-4">
                <h3 className="text-white font-medium mb-2">Data Access Rights</h3>
                <ul className="text-gray-400 text-sm space-y-1">
                  <li>• View all data we have about you</li>
                  <li>• Download your data in portable formats</li>
                  <li>• Request data correction or updates</li>
                </ul>
              </div>
              <div className="bg-white/5 rounded-lg p-4">
                <h3 className="text-white font-medium mb-2">Control & Deletion</h3>
                <ul className="text-gray-400 text-sm space-y-1">
                  <li>• Delete specific data sets or entire account</li>
                  <li>• Revoke platform access permissions</li>
                  <li>• Opt-out of data monetization programs</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">7. International Transfers</h2>
            <p className="text-gray-300 leading-relaxed">
              Your data may be processed and stored on the decentralized 0G Storage network, which operates globally. 
              We ensure appropriate safeguards are in place for international data transfers in compliance with applicable laws.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">8. Contact Us</h2>
            <div className="bg-white/5 rounded-lg p-4">
              <p className="text-gray-300 mb-2">
                If you have questions about this Privacy Policy or our data practices, contact us:
              </p>
              <ul className="text-gray-400 text-sm space-y-1">
                <li>• Email: privacy@opacus.xyz</li>
                <li>• Twitter: @OpacusAI</li>
                <li>• Address: Decentralized on 0G Chain</li>
              </ul>
            </div>
          </section>

          <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4">
            <div className="flex items-start">
              <AlertTriangle className="h-5 w-5 text-amber-400 mr-2 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-amber-400 font-medium text-sm">Important Notice</h3>
                <p className="text-amber-300 text-xs mt-1">
                  This Privacy Policy may be updated periodically. We will notify you of significant changes 
                  through the platform or via email. Continued use constitutes acceptance of updates.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="mt-8 text-center">
          <Link
            to="/"
            className="glass-morphism hover:bg-white/20 text-white px-6 py-3 rounded-xl font-medium transition-all hover-glow"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}