import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, Shield, AlertTriangle, CheckCircle, Users, Coins } from 'lucide-react';

export default function Terms() {
  return (
    <div className="min-h-screen pt-24 pb-8 px-6 lg:pl-64">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <div className="bg-gradient-to-r from-blue-500 to-cyan-600 p-3 rounded-lg mr-4">
              <FileText className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Terms of Service</h1>
              <p className="text-gray-400">Last updated: January 20, 2024</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="glass-morphism rounded-2xl p-8 space-y-8">
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">1. Acceptance of Terms</h2>
            <p className="text-gray-300 leading-relaxed">
              By accessing or using Opacus ("the Platform"), you agree to be bound by these Terms of Service ("Terms"). 
              If you disagree with any part of these terms, you may not access the Platform. These Terms apply to all 
              visitors, users, and others who access or use the service built on 0G Labs infrastructure.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">2. Description of Service</h2>
            <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-6">
              <h3 className="text-purple-400 font-semibold mb-3">Opacus Platform Services</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <h4 className="text-white font-medium mb-2">Core Features</h4>
                  <ul className="text-gray-300 text-sm space-y-1">
                    <li>• AI-powered digital twin creation</li>
                    <li>• Data monetization marketplace</li>
                    <li>• Decentralized identity (UDID) management</li>
                    <li>• Data pool collaboration</li>
                  </ul>
                </div>
                <div>
                  <h4 className="text-white font-medium mb-2">Infrastructure</h4>
                  <ul className="text-gray-300 text-sm space-y-1">
                    <li>• 0G Chain blockchain integration</li>
                    <li>• 0G Storage decentralized storage</li>
                    <li>• 0G Compute AI processing</li>
                    <li>• Smart contract automation</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">3. User Accounts & Responsibilities</h2>
            <div className="space-y-4">
              <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                <h3 className="text-green-400 font-semibold mb-2">Account Requirements</h3>
                <ul className="text-gray-300 text-sm space-y-1">
                  <li>• Must be 18 years or older</li>
                  <li>• Provide accurate and complete information</li>
                  <li>• Maintain security of your wallet and private keys</li>
                  <li>• Comply with all applicable laws and regulations</li>
                </ul>
              </div>
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                <h3 className="text-red-400 font-semibold mb-2">Prohibited Activities</h3>
                <ul className="text-gray-300 text-sm space-y-1">
                  <li>• Uploading false, misleading, or fraudulent data</li>
                  <li>• Attempting to hack or compromise the platform</li>
                  <li>• Violating intellectual property rights</li>
                  <li>• Using the service for illegal activities</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">4. Data Ownership & Licensing</h2>
            <div className="space-y-4">
              <div className="flex items-start">
                <Shield className="h-6 w-6 text-blue-400 mr-3 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-white font-semibold mb-2">Your Data Rights</h3>
                  <p className="text-gray-300 text-sm">
                    You retain ownership of all data you upload to the platform. By using Opacus, you grant us 
                    a limited license to process, store, and facilitate monetization of your data according to 
                    your preferences and consent settings.
                  </p>
                </div>
              </div>
              <div className="flex items-start">
                <Coins className="h-6 w-6 text-green-400 mr-3 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-white font-semibold mb-2">Monetization Rights</h3>
                  <p className="text-gray-300 text-sm">
                    You have the right to monetize your data through our marketplace and data pools. 
                    Opacus takes a platform fee as outlined in our fee structure. All transactions 
                    are recorded on 0G Chain for transparency.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">5. Platform Fees & Payments</h2>
            <div className="bg-white/5 rounded-lg p-6">
              <div className="grid md:grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-400 mb-1">5%</div>
                  <div className="text-gray-400 text-sm">Marketplace Fee</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-400 mb-1">3%</div>
                  <div className="text-gray-400 text-sm">Data Pool Fee</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-400 mb-1">Free</div>
                  <div className="text-gray-400 text-sm">UDID Creation</div>
                </div>
              </div>
              <p className="text-gray-300 text-sm mt-4">
                All fees are automatically deducted from transactions on 0G Chain. Gas fees for blockchain 
                transactions are separate and paid directly to the network.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">6. Privacy & Security</h2>
            <p className="text-gray-300 mb-4">
              We implement industry-leading security measures including:
            </p>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-white/5 rounded-lg p-4">
                <h3 className="text-white font-medium mb-2">Technical Security</h3>
                <ul className="text-gray-400 text-sm space-y-1">
                  <li>• AES-256 encryption</li>
                  <li>• Zero-knowledge proofs</li>
                  <li>• Decentralized storage on 0G</li>
                  <li>• Smart contract security audits</li>
                </ul>
              </div>
              <div className="bg-white/5 rounded-lg p-4">
                <h3 className="text-white font-medium mb-2">Privacy Protection</h3>
                <ul className="text-gray-400 text-sm space-y-1">
                  <li>• Data anonymization</li>
                  <li>• Granular consent controls</li>
                  <li>• Right to deletion</li>
                  <li>• GDPR compliance</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">7. Disclaimers & Limitations</h2>
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-6">
              <div className="flex items-start">
                <AlertTriangle className="h-6 w-6 text-amber-400 mr-3 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-amber-400 font-semibold mb-2">Important Disclaimers</h3>
                  <ul className="text-amber-300 text-sm space-y-2">
                    <li>• The platform is provided "as is" without warranties of any kind</li>
                    <li>• Cryptocurrency and blockchain technologies involve inherent risks</li>
                    <li>• We are not responsible for losses due to market volatility</li>
                    <li>• Users are responsible for their own wallet security and private keys</li>
                    <li>• Platform availability may be affected by network conditions</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">8. Termination</h2>
            <p className="text-gray-300 leading-relaxed">
              We may terminate or suspend your account immediately, without prior notice or liability, 
              for any reason whatsoever, including without limitation if you breach the Terms. 
              Upon termination, your right to use the service will cease immediately, but your data 
              ownership rights remain intact.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">9. Governing Law</h2>
            <p className="text-gray-300 leading-relaxed">
              These Terms shall be interpreted and governed by the laws of the jurisdiction where 
              the service is primarily operated, without regard to conflict of law provisions. 
              Any disputes shall be resolved through binding arbitration.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">10. Contact Information</h2>
            <div className="bg-white/5 rounded-lg p-4">
              <p className="text-gray-300 mb-2">
                For questions about these Terms of Service, contact us:
              </p>
              <ul className="text-gray-400 text-sm space-y-1">
                <li>• Email: legal@opacus.xyz</li>
                <li>• Twitter: @OpacusAI</li>
                <li>• Platform: Built on 0G Chain</li>
              </ul>
            </div>
          </section>

          <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
            <div className="flex items-start">
              <CheckCircle className="h-5 w-5 text-green-400 mr-2 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-green-400 font-medium text-sm">Agreement</h3>
                <p className="text-green-300 text-xs mt-1">
                  By using Opacus, you acknowledge that you have read, understood, and agree to be bound by these Terms of Service.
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