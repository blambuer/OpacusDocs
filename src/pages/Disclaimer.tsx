import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Shield, TrendingDown, Zap, Info } from 'lucide-react';

export default function Disclaimer() {
  return (
    <div className="min-h-screen pt-24 pb-8 px-6 lg:pl-64">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <div className="bg-gradient-to-r from-amber-500 to-orange-600 p-3 rounded-lg mr-4">
              <AlertTriangle className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Disclaimer</h1>
              <p className="text-gray-400">Important legal and risk information</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="glass-morphism rounded-2xl p-8 space-y-8">
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-6">
            <div className="flex items-start">
              <AlertTriangle className="h-6 w-6 text-red-400 mr-3 flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-red-400 font-bold text-xl mb-2">Important Risk Warning</h2>
                <p className="text-red-300 leading-relaxed">
                  Opacus involves blockchain technology, cryptocurrency transactions, and data monetization. 
                  These activities carry inherent risks including but not limited to financial loss, 
                  technical failures, and regulatory changes. Please read this disclaimer carefully.
                </p>
              </div>
            </div>
          </div>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">1. General Disclaimer</h2>
            <p className="text-gray-300 leading-relaxed mb-4">
              The information provided on Opacus is for general informational purposes only. 
              All information on the platform is provided in good faith, however we make no 
              representation or warranty of any kind, express or implied, regarding the accuracy, 
              adequacy, validity, reliability, availability, or completeness of any information on the platform.
            </p>
            <div className="bg-white/5 rounded-lg p-4">
              <h3 className="text-white font-medium mb-2">No Professional Advice</h3>
              <p className="text-gray-400 text-sm">
                The platform does not provide financial, investment, legal, or tax advice. 
                Consult with qualified professionals before making any decisions based on platform content.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">2. Blockchain & Cryptocurrency Risks</h2>
            <div className="space-y-4">
              <div className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-4">
                <div className="flex items-start">
                  <TrendingDown className="h-5 w-5 text-orange-400 mr-2 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="text-orange-400 font-semibold mb-2">Market Volatility</h3>
                    <p className="text-orange-300 text-sm">
                      Cryptocurrency values are highly volatile and can result in significant financial losses. 
                      The value of OG tokens and other cryptocurrencies may fluctuate dramatically.
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                <div className="flex items-start">
                  <Shield className="h-5 w-5 text-red-400 mr-2 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="text-red-400 font-semibold mb-2">Technical Risks</h3>
                    <p className="text-red-300 text-sm">
                      Blockchain technology is experimental and may contain bugs, vulnerabilities, or fail to operate as intended. 
                      Smart contracts are immutable and may contain errors that cannot be corrected.
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4">
                <div className="flex items-start">
                  <Zap className="h-5 w-5 text-purple-400 mr-2 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="text-purple-400 font-semibold mb-2">Network Dependencies</h3>
                    <p className="text-purple-300 text-sm">
                      The platform depends on 0G Labs infrastructure including 0G Chain, 0G Storage, and 0G Compute. 
                      Network outages, congestion, or failures may affect platform functionality.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">3. Data & Privacy Risks</h2>
            <div className="space-y-4">
              <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                <h3 className="text-blue-400 font-semibold mb-2">Data Security</h3>
                <p className="text-gray-300 text-sm">
                  While we implement advanced security measures including AES-256 encryption and zero-knowledge proofs, 
                  no system is completely secure. Data breaches, though unlikely, could potentially occur.
                </p>
              </div>
              <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                <h3 className="text-green-400 font-semibold mb-2">Data Monetization</h3>
                <p className="text-gray-300 text-sm">
                  Data monetization involves sharing anonymized data with third parties. While privacy protections 
                  are in place, there are inherent risks in any data sharing arrangement.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">4. Regulatory Risks</h2>
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-6">
              <h3 className="text-amber-400 font-semibold mb-3">Regulatory Uncertainty</h3>
              <ul className="text-amber-300 text-sm space-y-2">
                <li>• Cryptocurrency and blockchain regulations are evolving and vary by jurisdiction</li>
                <li>• Future regulatory changes may affect platform operations or accessibility</li>
                <li>• Data protection laws may impact data monetization activities</li>
                <li>• Tax implications of cryptocurrency transactions may change</li>
                <li>• Users are responsible for compliance with local laws and regulations</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">5. Platform Limitations</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-white/5 rounded-lg p-4">
                <h3 className="text-white font-medium mb-2">Service Availability</h3>
                <ul className="text-gray-400 text-sm space-y-1">
                  <li>• Platform may experience downtime or interruptions</li>
                  <li>• Features may be modified or discontinued</li>
                  <li>• Performance may vary based on network conditions</li>
                </ul>
              </div>
              <div className="bg-white/5 rounded-lg p-4">
                <h3 className="text-white font-medium mb-2">User Responsibilities</h3>
                <ul className="text-gray-400 text-sm space-y-1">
                  <li>• Secure storage of private keys and wallet information</li>
                  <li>• Verification of transaction details before confirmation</li>
                  <li>• Compliance with applicable laws and regulations</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">6. Third-Party Services</h2>
            <p className="text-gray-300 leading-relaxed mb-4">
              Opacus integrates with various third-party services including:
            </p>
            <div className="bg-white/5 rounded-lg p-4">
              <ul className="text-gray-400 text-sm space-y-1">
                <li>• 0G Labs infrastructure (0G Chain, 0G Storage, 0G Compute)</li>
                <li>• Social media platforms and APIs</li>
                <li>• E-commerce and financial service providers</li>
                <li>• Cryptocurrency exchanges and wallets</li>
              </ul>
              <p className="text-gray-400 text-xs mt-3">
                We are not responsible for the performance, security, or availability of third-party services.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">7. Limitation of Liability</h2>
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-6">
              <p className="text-red-300 text-sm leading-relaxed">
                TO THE MAXIMUM EXTENT PERMITTED BY LAW, OPACUS AND ITS AFFILIATES SHALL NOT BE LIABLE 
                FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR ANY LOSS 
                OF PROFITS OR REVENUES, WHETHER INCURRED DIRECTLY OR INDIRECTLY, OR ANY LOSS OF DATA, 
                USE, GOODWILL, OR OTHER INTANGIBLE LOSSES, RESULTING FROM YOUR USE OF THE PLATFORM.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">8. Updates to Disclaimer</h2>
            <p className="text-gray-300 leading-relaxed">
              This disclaimer may be updated from time to time to reflect changes in our practices, 
              technology, legal requirements, or other factors. We encourage users to review this 
              disclaimer periodically for any changes.
            </p>
          </section>

          <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
            <div className="flex items-start">
              <Info className="h-5 w-5 text-blue-400 mr-2 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-blue-400 font-medium text-sm">Acknowledgment</h3>
                <p className="text-blue-300 text-xs mt-1">
                  By using Opacus, you acknowledge that you have read, understood, and accept all risks 
                  and disclaimers outlined above. Use the platform at your own risk and discretion.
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