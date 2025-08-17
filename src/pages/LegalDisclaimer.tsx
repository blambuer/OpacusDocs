import React from 'react';
import { Link } from 'react-router-dom';
import { Scale, AlertTriangle, Shield, FileText, Globe, Users } from 'lucide-react';

export default function LegalDisclaimer() {
  return (
    <div className="min-h-screen pt-24 pb-8 px-6 lg:pl-64">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-3 rounded-lg mr-4">
              <Scale className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Legal Disclaimer</h1>
              <p className="text-gray-400">Comprehensive legal information and disclosures</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="glass-morphism rounded-2xl p-8 space-y-8">
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-6">
            <div className="flex items-start">
              <AlertTriangle className="h-6 w-6 text-amber-400 mr-3 flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-amber-400 font-bold text-xl mb-2">Legal Notice</h2>
                <p className="text-amber-300 leading-relaxed">
                  This legal disclaimer governs your use of Opacus and provides important information 
                  about our legal obligations, limitations, and your rights as a user. Please read 
                  this document carefully as it affects your legal rights.
                </p>
              </div>
            </div>
          </div>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">1. Platform Nature & Purpose</h2>
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-6">
              <h3 className="text-blue-400 font-semibold mb-3">Experimental Technology Platform</h3>
              <p className="text-gray-300 leading-relaxed mb-4">
                Opacus is an experimental platform utilizing cutting-edge blockchain, AI, and decentralized 
                storage technologies. The platform is provided for research, educational, and early adoption 
                purposes. Users acknowledge that they are participating in experimental technology deployment.
              </p>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <h4 className="text-white font-medium mb-2">Core Technologies</h4>
                  <ul className="text-gray-400 text-sm space-y-1">
                    <li>• 0G Labs blockchain infrastructure</li>
                    <li>• AI-powered digital twin creation</li>
                    <li>• Decentralized data storage</li>
                    <li>• Smart contract automation</li>
                  </ul>
                </div>
                <div>
                  <h4 className="text-white font-medium mb-2">Experimental Nature</h4>
                  <ul className="text-gray-400 text-sm space-y-1">
                    <li>• Beta software with potential bugs</li>
                    <li>• Evolving features and functionality</li>
                    <li>• Performance may vary</li>
                    <li>• Subject to technical limitations</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">2. Regulatory Compliance</h2>
            <div className="space-y-4">
              <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                <div className="flex items-start">
                  <Globe className="h-5 w-5 text-green-400 mr-2 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="text-green-400 font-semibold mb-2">Jurisdictional Compliance</h3>
                    <p className="text-gray-300 text-sm">
                      Opacus operates in compliance with applicable laws in jurisdictions where legally permitted. 
                      Users are responsible for ensuring their use complies with local laws and regulations.
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4">
                <div className="flex items-start">
                  <Shield className="h-5 w-5 text-purple-400 mr-2 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="text-purple-400 font-semibold mb-2">Data Protection Compliance</h3>
                    <p className="text-gray-300 text-sm">
                      We comply with GDPR, CCPA, and other applicable data protection regulations. 
                      Our privacy-first architecture ensures user data rights are protected and enforceable.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">3. Financial & Investment Disclaimers</h2>
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-6">
              <h3 className="text-red-400 font-bold mb-3">Not Financial Advice</h3>
              <div className="space-y-3">
                <p className="text-red-300 text-sm">
                  Opacus does not provide financial, investment, legal, or tax advice. All information 
                  provided is for educational and informational purposes only. Users should consult 
                  qualified professionals before making financial decisions.
                </p>
                <div className="bg-red-500/20 rounded p-3">
                  <h4 className="text-red-400 font-medium text-sm mb-1">Investment Risks</h4>
                  <ul className="text-red-300 text-xs space-y-1">
                    <li>• Cryptocurrency values are highly volatile and may result in total loss</li>
                    <li>• Past performance does not guarantee future results</li>
                    <li>• Regulatory changes may affect token values and platform operations</li>
                    <li>• Technical failures may result in loss of access or funds</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">4. Intellectual Property Rights</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-white/5 rounded-lg p-4">
                <h3 className="text-white font-medium mb-2">Platform IP</h3>
                <p className="text-gray-400 text-sm mb-2">
                  Opacus platform, including software, designs, and documentation, is protected by intellectual property laws.
                </p>
                <ul className="text-gray-400 text-xs space-y-1">
                  <li>• Proprietary algorithms and AI models</li>
                  <li>• User interface and experience designs</li>
                  <li>• Documentation and educational content</li>
                  <li>• Trademarks and brand elements</li>
                </ul>
              </div>
              <div className="bg-white/5 rounded-lg p-4">
                <h3 className="text-white font-medium mb-2">User Data Rights</h3>
                <p className="text-gray-400 text-sm mb-2">
                  Users retain ownership of their personal data while granting limited usage rights to the platform.
                </p>
                <ul className="text-gray-400 text-xs space-y-1">
                  <li>• Full ownership of original data</li>
                  <li>• Limited license for platform operations</li>
                  <li>• Right to revoke access at any time</li>
                  <li>• Control over monetization permissions</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">5. Third-Party Dependencies</h2>
            <div className="space-y-4">
              <p className="text-gray-300">
                Opacus relies on various third-party services and technologies. We are not responsible 
                for the performance, availability, or security of these external services:
              </p>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="bg-white/5 rounded-lg p-4">
                  <h4 className="text-white font-medium mb-2">Blockchain Infrastructure</h4>
                  <ul className="text-gray-400 text-xs space-y-1">
                    <li>• 0G Labs network components</li>
                    <li>• Ethereum ecosystem tools</li>
                    <li>• Wallet providers (MetaMask, etc.)</li>
                  </ul>
                </div>
                <div className="bg-white/5 rounded-lg p-4">
                  <h4 className="text-white font-medium mb-2">Data Sources</h4>
                  <ul className="text-gray-400 text-xs space-y-1">
                    <li>• Social media platform APIs</li>
                    <li>• E-commerce service integrations</li>
                    <li>• Health and fitness data providers</li>
                  </ul>
                </div>
                <div className="bg-white/5 rounded-lg p-4">
                  <h4 className="text-white font-medium mb-2">Technical Services</h4>
                  <ul className="text-gray-400 text-xs space-y-1">
                    <li>• Cloud infrastructure providers</li>
                    <li>• Content delivery networks</li>
                    <li>• Security and monitoring tools</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">6. Limitation of Liability</h2>
            <div className="bg-gray-800/50 border border-gray-600 rounded-lg p-6">
              <h3 className="text-white font-bold mb-3">MAXIMUM LIABILITY LIMITATION</h3>
              <p className="text-gray-300 text-sm leading-relaxed mb-4">
                TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, IN NO EVENT SHALL OPACUS, 
                ITS AFFILIATES, DIRECTORS, EMPLOYEES, OR AGENTS BE LIABLE FOR ANY INDIRECT, 
                INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING WITHOUT 
                LIMITATION, LOSS OF PROFITS, DATA, USE, GOODWILL, OR OTHER INTANGIBLE LOSSES.
              </p>
              <div className="bg-gray-700/50 rounded p-3">
                <p className="text-gray-400 text-xs">
                  Our total liability for any claims arising from or related to the platform 
                  shall not exceed the amount paid by you to Opacus in the twelve (12) months 
                  preceding the claim, or $100 USD, whichever is greater.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">7. Indemnification</h2>
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
              <p className="text-gray-300 text-sm leading-relaxed">
                Users agree to indemnify and hold harmless Opacus and its affiliates from any claims, 
                damages, losses, or expenses arising from: (a) use of the platform, (b) violation of 
                these terms, (c) violation of any rights of third parties, or (d) any content or data 
                provided by the user.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">8. Dispute Resolution</h2>
            <div className="space-y-4">
              <div className="bg-white/5 rounded-lg p-4">
                <h3 className="text-white font-medium mb-2">Binding Arbitration</h3>
                <p className="text-gray-400 text-sm">
                  Any disputes arising from or relating to the platform shall be resolved through 
                  binding arbitration rather than in court, except where prohibited by law.
                </p>
              </div>
              <div className="bg-white/5 rounded-lg p-4">
                <h3 className="text-white font-medium mb-2">Governing Law</h3>
                <p className="text-gray-400 text-sm">
                  These terms and any disputes shall be governed by the laws of the jurisdiction 
                  where Opacus is primarily operated, without regard to conflict of law principles.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">9. Contact Information</h2>
            <div className="bg-white/5 rounded-lg p-6">
              <div className="flex items-start">
                <FileText className="h-5 w-5 text-blue-400 mr-3 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-white font-medium mb-2">Legal Inquiries</h3>
                  <p className="text-gray-300 text-sm mb-3">
                    For legal questions, compliance issues, or formal notices:
                  </p>
                  <ul className="text-gray-400 text-sm space-y-1">
                    <li>• Email: legal@opacus.xyz</li>
                    <li>• Twitter: @OpacusAI</li>
                    <li>• Platform: Built on 0G Chain</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          <div className="bg-indigo-500/10 border border-indigo-500/30 rounded-lg p-4">
            <div className="flex items-start">
              <Users className="h-5 w-5 text-indigo-400 mr-2 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-indigo-400 font-medium text-sm">User Acknowledgment</h3>
                <p className="text-indigo-300 text-xs mt-1">
                  By using Opacus, you acknowledge that you have read, understood, and agree to be bound 
                  by this Legal Disclaimer and all associated terms and conditions.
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