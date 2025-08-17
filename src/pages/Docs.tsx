import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  FileText, 
  Code, 
  Database, 
  Shield, 
  Coins, 
  Brain,
  ChevronRight,
  ChevronDown,
  Copy,
  ExternalLink,
  Zap,
  Award,
  Users,
  Globe,
  Lock,
  Activity,
  Settings,
  Search,
  ArrowRight,
  CheckCircle,
  Star,
  Layers,
  Network,
  Key,
  Eye,
  Workflow
} from 'lucide-react';

export default function Docs() {
  const [activeSection, setActiveSection] = useState('overview');
  const [expandedSections, setExpandedSections] = useState<string[]>(['getting-started']);
  const [searchTerm, setSearchTerm] = useState('');

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => 
      prev.includes(sectionId) 
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const documentation = [
    {
      id: 'overview',
      title: 'Overview',
      icon: FileText,
      color: 'from-blue-500 to-cyan-600',
      sections: [
        {
          id: 'what-is-opacus',
          title: 'What is OpacusAI?',
          content: `OpacusAI is a revolutionary platform that transforms your personal data into valuable digital assets through AI-powered digital twins and blockchain technology.`,
          visual: 'platform-overview'
        },
        {
          id: 'key-features',
          title: 'Core Features',
          content: `Discover the powerful features that make OpacusAI unique in the data monetization space.`,
          visual: 'features-grid'
        },
        {
          id: 'architecture',
          title: 'Platform Architecture',
          content: `Built on cutting-edge 0G Labs infrastructure for maximum performance and security.`,
          visual: 'architecture-diagram'
        }
      ]
    },
    {
      id: 'getting-started',
      title: 'Getting Started',
      icon: Zap,
      color: 'from-green-500 to-emerald-600',
      sections: [
        {
          id: 'quick-start',
          title: 'Quick Start Guide',
          content: `Get up and running with OpacusAI in just 5 minutes.`,
          visual: 'quick-start-flow'
        },
        {
          id: 'wallet-setup',
          title: 'Wallet Connection',
          content: `Connect your MetaMask wallet and configure 0G Chain network.`,
          visual: 'wallet-setup'
        },
        {
          id: 'first-steps',
          title: 'Your First INFT',
          content: `Create your first Intelligent NFT and start monetizing your data.`,
          visual: 'first-inft-flow'
        }
      ]
    },
    {
      id: 'digital-twin',
      title: 'Digital Twin & INFTs',
      icon: Brain,
      color: 'from-purple-500 to-violet-600',
      sections: [
        {
          id: 'twin-creation',
          title: 'Digital Twin Creation',
          content: `Learn how AI creates your digital representation from personal data.`,
          visual: 'twin-creation-process'
        },
        {
          id: 'inft-tokenization',
          title: 'INFT Tokenization',
          content: `Transform your digital twin into a tradeable ERC-7857 token.`,
          visual: 'tokenization-flow'
        },
        {
          id: 'ai-services',
          title: 'AI-as-a-Service',
          content: `Monetize your digital twin through authorized AI services.`,
          visual: 'ai-service-diagram'
        }
      ]
    },
    {
      id: 'marketplace',
      title: 'Marketplace',
      icon: Coins,
      color: 'from-orange-500 to-red-600',
      sections: [
        {
          id: 'trading-infts',
          title: 'Trading INFTs',
          content: `Buy, sell, and trade Intelligent NFTs on the marketplace.`,
          visual: 'marketplace-flow'
        },
        {
          id: 'pricing-strategy',
          title: 'Pricing Strategy',
          content: `AI-powered pricing optimization for maximum returns.`,
          visual: 'pricing-chart'
        }
      ]
    },
    {
      id: 'technical',
      title: 'Technical Reference',
      icon: Code,
      color: 'from-gray-500 to-slate-600',
      sections: [
        {
          id: 'smart-contracts',
          title: 'Smart Contracts',
          content: `Detailed contract documentation and integration guides.`,
          visual: 'contract-diagram'
        },
        {
          id: 'api-reference',
          title: 'API Reference',
          content: `Complete API documentation with examples and best practices.`,
          visual: 'api-structure'
        }
      ]
    }
  ];

  const renderVisual = (visualType: string) => {
    switch (visualType) {
      case 'platform-overview':
        return (
          <div className="bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-2xl p-8 mb-6">
            <div className="grid md:grid-cols-3 gap-6 text-center">
              <div className="space-y-4">
                <div className="bg-gradient-to-r from-blue-500 to-cyan-600 p-4 rounded-xl w-16 h-16 mx-auto flex items-center justify-center">
                  <Key className="h-8 w-8 text-white" />
                </div>
                <h4 className="text-white font-semibold">Opacus Key</h4>
                <p className="text-gray-400 text-sm">Universal Digital Identity</p>
              </div>
              <div className="space-y-4">
                <div className="bg-gradient-to-r from-purple-500 to-violet-600 p-4 rounded-xl w-16 h-16 mx-auto flex items-center justify-center">
                  <Brain className="h-8 w-8 text-white" />
                </div>
                <h4 className="text-white font-semibold">Opacus Echo</h4>
                <p className="text-gray-400 text-sm">AI Digital Twin</p>
              </div>
              <div className="space-y-4">
                <div className="bg-gradient-to-r from-orange-500 to-red-600 p-4 rounded-xl w-16 h-16 mx-auto flex items-center justify-center">
                  <Award className="h-8 w-8 text-white" />
                </div>
                <h4 className="text-white font-semibold">Opacus Shard</h4>
                <p className="text-gray-400 text-sm">ERC-7857 INFT</p>
              </div>
            </div>
            <div className="flex items-center justify-center mt-8">
              <ArrowRight className="h-6 w-6 text-purple-400" />
              <span className="text-purple-400 mx-4">Data Flow</span>
              <ArrowRight className="h-6 w-6 text-purple-400" />
            </div>
          </div>
        );

      case 'features-grid':
        return (
          <div className="grid md:grid-cols-2 gap-6 mb-6">
            {[
              { icon: Shield, title: 'Privacy First', desc: 'AES-256 encryption & zero-knowledge proofs' },
              { icon: Coins, title: 'Data Monetization', desc: 'Multiple revenue streams from your data' },
              { icon: Brain, title: 'AI-Powered', desc: 'Advanced machine learning algorithms' },
              { icon: Network, title: '0G Integration', desc: 'Built on 0G Labs infrastructure' }
            ].map((feature, index) => (
              <div key={index} className="bg-white/5 rounded-xl p-4 flex items-center">
                <div className="bg-gradient-to-r from-purple-500 to-violet-600 p-3 rounded-lg mr-4">
                  <feature.icon className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h5 className="text-white font-semibold">{feature.title}</h5>
                  <p className="text-gray-400 text-sm">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        );

      case 'architecture-diagram':
        return (
          <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-2xl p-8 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="bg-gradient-to-r from-blue-500 to-cyan-600 p-4 rounded-xl mb-3">
                  <Database className="h-8 w-8 text-white mx-auto" />
                </div>
                <h5 className="text-white font-semibold mb-1">0G Chain</h5>
                <p className="text-gray-400 text-xs">2,500+ TPS Blockchain</p>
              </div>
              <div className="text-center">
                <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-4 rounded-xl mb-3">
                  <Shield className="h-8 w-8 text-white mx-auto" />
                </div>
                <h5 className="text-white font-semibold mb-1">0G Storage</h5>
                <p className="text-gray-400 text-xs">Decentralized Storage</p>
              </div>
              <div className="text-center">
                <div className="bg-gradient-to-r from-purple-500 to-violet-600 p-4 rounded-xl mb-3">
                  <Brain className="h-8 w-8 text-white mx-auto" />
                </div>
                <h5 className="text-white font-semibold mb-1">0G Compute</h5>
                <p className="text-gray-400 text-xs">AI Processing</p>
              </div>
              <div className="text-center">
                <div className="bg-gradient-to-r from-orange-500 to-red-600 p-4 rounded-xl mb-3">
                  <Activity className="h-8 w-8 text-white mx-auto" />
                </div>
                <h5 className="text-white font-semibold mb-1">0G DA</h5>
                <p className="text-gray-400 text-xs">Data Availability</p>
              </div>
            </div>
          </div>
        );

      case 'quick-start-flow':
        return (
          <div className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-2xl p-6 mb-6">
            <div className="flex items-center justify-between">
              {[
                { icon: Globe, label: 'Connect Wallet', step: '1' },
                { icon: Key, label: 'Create UDID', step: '2' },
                { icon: Brain, label: 'Build Twin', step: '3' },
                { icon: Award, label: 'Mint INFT', step: '4' },
                { icon: Coins, label: 'Start Earning', step: '5' }
              ].map((item, index) => (
                <div key={index} className="flex flex-col items-center">
                  <div className="relative">
                    <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-3 rounded-full mb-2">
                      <item.icon className="h-6 w-6 text-white" />
                    </div>
                    <div className="absolute -top-1 -right-1 bg-white text-green-600 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">
                      {item.step}
                    </div>
                  </div>
                  <span className="text-white text-sm font-medium">{item.label}</span>
                  {index < 4 && <ArrowRight className="h-4 w-4 text-green-400 mt-2" />}
                </div>
              ))}
            </div>
          </div>
        );

      case 'wallet-setup':
        return (
          <div className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 rounded-2xl p-6 mb-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h5 className="text-blue-400 font-semibold">Network Configuration</h5>
                <div className="bg-white/5 rounded-lg p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Chain ID:</span>
                    <span className="text-white font-mono">16601</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Network:</span>
                    <span className="text-white">0G-Galileo-Testnet</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Currency:</span>
                    <span className="text-white">OG</span>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <h5 className="text-cyan-400 font-semibold">Connection Steps</h5>
                <div className="space-y-2">
                  {[
                    'Install MetaMask Extension',
                    'Click "Connect Wallet"',
                    'Approve Connection',
                    'Network Auto-Added'
                  ].map((step, index) => (
                    <div key={index} className="flex items-center">
                      <div className="bg-cyan-500 rounded-full w-6 h-6 flex items-center justify-center text-white text-xs mr-3">
                        {index + 1}
                      </div>
                      <span className="text-gray-300 text-sm">{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 'first-inft-flow':
        return (
          <div className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-2xl p-6 mb-6">
            <div className="text-center mb-6">
              <h5 className="text-purple-400 font-semibold mb-2">INFT Creation Workflow</h5>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full w-3/4"></div>
              </div>
              <p className="text-gray-400 text-sm mt-2">Typical completion time: 5-10 minutes</p>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              {[
                { icon: Database, title: 'Data Collection', desc: 'Connect platforms & sync data' },
                { icon: Brain, title: 'AI Processing', desc: 'Create digital twin with 0G Compute' },
                { icon: Award, title: 'INFT Minting', desc: 'Tokenize as ERC-7857 on 0G Chain' }
              ].map((step, index) => (
                <div key={index} className="bg-white/5 rounded-lg p-4 text-center">
                  <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-3 rounded-lg w-12 h-12 mx-auto mb-3 flex items-center justify-center">
                    <step.icon className="h-6 w-6 text-white" />
                  </div>
                  <h6 className="text-white font-medium mb-1">{step.title}</h6>
                  <p className="text-gray-400 text-xs">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        );

      case 'twin-creation-process':
        return (
          <div className="bg-gradient-to-br from-indigo-500/10 to-purple-500/10 rounded-2xl p-6 mb-6">
            <div className="flex items-center justify-center mb-6">
              <div className="relative">
                <div className="bg-gradient-to-r from-indigo-500 to-purple-500 p-6 rounded-2xl">
                  <Brain className="h-12 w-12 text-white" />
                </div>
                <div className="absolute -top-2 -right-2 bg-green-500 rounded-full p-1">
                  <CheckCircle className="h-4 w-4 text-white" />
                </div>
              </div>
            </div>
            <div className="grid md:grid-cols-4 gap-4 text-center">
              {[
                { label: 'Data Sources', value: '8+', color: 'text-blue-400' },
                { label: 'AI Models', value: '12', color: 'text-purple-400' },
                { label: 'Accuracy', value: '94%', color: 'text-green-400' },
                { label: 'Processing', value: '< 5min', color: 'text-orange-400' }
              ].map((stat, index) => (
                <div key={index} className="bg-white/5 rounded-lg p-3">
                  <div className={`text-2xl font-bold ${stat.color} mb-1`}>{stat.value}</div>
                  <div className="text-gray-400 text-xs">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'tokenization-flow':
        return (
          <div className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 rounded-2xl p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h5 className="text-yellow-400 font-semibold">ERC-7857 INFT Standard</h5>
              <div className="bg-yellow-500/20 text-yellow-400 px-3 py-1 rounded-full text-xs">
                Intelligent NFT
              </div>
            </div>
            <div className="space-y-3">
              {[
                { feature: 'Oracle-verified transfers', icon: Shield },
                { feature: 'Privacy-preserving cloning', icon: Eye },
                { feature: 'Usage authorization system', icon: Users },
                { feature: 'Automatic royalty distribution', icon: Coins }
              ].map((item, index) => (
                <div key={index} className="flex items-center bg-white/5 rounded-lg p-3">
                  <item.icon className="h-5 w-5 text-yellow-400 mr-3" />
                  <span className="text-white">{item.feature}</span>
                  <CheckCircle className="h-4 w-4 text-green-400 ml-auto" />
                </div>
              ))}
            </div>
          </div>
        );

      case 'ai-service-diagram':
        return (
          <div className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 rounded-2xl p-6 mb-6">
            <div className="text-center mb-6">
              <h5 className="text-cyan-400 font-semibold mb-2">AI-as-a-Service Revenue Model</h5>
              <div className="bg-white/5 rounded-lg p-4 inline-block">
                <div className="text-3xl font-bold text-green-400 mb-1">$200-800</div>
                <div className="text-gray-400 text-sm">Monthly Potential</div>
              </div>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              {[
                { type: 'Direct Usage', rate: '60%', color: 'bg-blue-500' },
                { type: 'Royalties', rate: '25%', color: 'bg-purple-500' },
                { type: 'Licensing', rate: '15%', color: 'bg-green-500' }
              ].map((revenue, index) => (
                <div key={index} className="bg-white/5 rounded-lg p-4 text-center">
                  <div className={`${revenue.color} h-2 rounded-full mb-3`} style={{ width: revenue.rate }}></div>
                  <h6 className="text-white font-medium">{revenue.type}</h6>
                  <p className="text-gray-400 text-sm">{revenue.rate}</p>
                </div>
              ))}
            </div>
          </div>
        );

      case 'marketplace-flow':
        return (
          <div className="bg-gradient-to-br from-orange-500/10 to-red-500/10 rounded-2xl p-6 mb-6">
            <div className="flex items-center justify-center space-x-8">
              {[
                { icon: Search, label: 'Discover', desc: 'Browse verified INFTs' },
                { icon: Shield, label: 'Verify', desc: 'Oracle validation' },
                { icon: Coins, label: 'Purchase', desc: 'Secure transaction' },
                { icon: Key, label: 'Own', desc: 'Full ownership rights' }
              ].map((step, index) => (
                <div key={index} className="text-center">
                  <div className="bg-gradient-to-r from-orange-500 to-red-600 p-4 rounded-xl mb-2">
                    <step.icon className="h-6 w-6 text-white" />
                  </div>
                  <h6 className="text-white font-medium text-sm">{step.label}</h6>
                  <p className="text-gray-400 text-xs">{step.desc}</p>
                  {index < 3 && <ArrowRight className="h-4 w-4 text-orange-400 mx-auto mt-2" />}
                </div>
              ))}
            </div>
          </div>
        );

      case 'pricing-chart':
        return (
          <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 rounded-2xl p-6 mb-6">
            <h5 className="text-green-400 font-semibold mb-4">AI-Powered Pricing Optimization</h5>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h6 className="text-white font-medium mb-3">Price Factors</h6>
                <div className="space-y-2">
                  {[
                    { factor: 'Data Quality', weight: '40%', color: 'bg-green-500' },
                    { factor: 'Market Demand', weight: '30%', color: 'bg-blue-500' },
                    { factor: 'Uniqueness', weight: '20%', color: 'bg-purple-500' },
                    { factor: 'Recency', weight: '10%', color: 'bg-orange-500' }
                  ].map((item, index) => (
                    <div key={index} className="flex items-center">
                      <div className={`${item.color} w-3 h-3 rounded-full mr-3`}></div>
                      <span className="text-gray-300 text-sm flex-1">{item.factor}</span>
                      <span className="text-white text-sm">{item.weight}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h6 className="text-white font-medium mb-3">Price Range</h6>
                <div className="bg-white/5 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-400 text-sm">Basic Data</span>
                    <span className="text-white">10-50 OG</span>
                  </div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-400 text-sm">Premium Data</span>
                    <span className="text-white">50-200 OG</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 text-sm">AI Agents</span>
                    <span className="text-white">200-1000 OG</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'contract-diagram':
        return (
          <div className="bg-gradient-to-br from-gray-700/30 to-gray-800/30 rounded-2xl p-6 mb-6">
            <div className="text-center mb-6">
              <h5 className="text-gray-300 font-semibold mb-2">Smart Contract Architecture</h5>
              <div className="bg-white/5 rounded-lg p-4 inline-block">
                <code className="text-green-400 text-sm">0x84a5428e0f78628c732b4044034935b3dadb1bd0</code>
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h6 className="text-white font-medium mb-3">Core Functions</h6>
                <div className="space-y-2">
                  {['mint()', 'transfer()', 'clone()', 'authorizeUsage()'].map((func, index) => (
                    <div key={index} className="bg-white/5 rounded p-2">
                      <code className="text-blue-400 text-sm">{func}</code>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h6 className="text-white font-medium mb-3">Standards</h6>
                <div className="space-y-2">
                  {[
                    { standard: 'ERC-7857', desc: 'Intelligent NFT' },
                    { standard: 'ERC-2981', desc: 'Royalty Standard' },
                    { standard: 'ERC-165', desc: 'Interface Detection' }
                  ].map((item, index) => (
                    <div key={index} className="bg-white/5 rounded p-2 flex justify-between">
                      <code className="text-purple-400 text-sm">{item.standard}</code>
                      <span className="text-gray-400 text-xs">{item.desc}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 'api-structure':
        return (
          <div className="bg-gradient-to-br from-slate-600/20 to-gray-700/20 rounded-2xl p-6 mb-6">
            <div className="grid md:grid-cols-3 gap-4">
              {[
                { 
                  title: '0G Chain API', 
                  endpoints: ['createUDID()', 'mintINFT()', 'transfer()'],
                  color: 'from-blue-500 to-cyan-600'
                },
                { 
                  title: '0G Storage API', 
                  endpoints: ['upload()', 'download()', 'encrypt()'],
                  color: 'from-green-500 to-emerald-600'
                },
                { 
                  title: '0G Compute API', 
                  endpoints: ['inference()', 'optimize()', 'analyze()'],
                  color: 'from-purple-500 to-violet-600'
                }
              ].map((api, index) => (
                <div key={index} className="bg-white/5 rounded-lg p-4">
                  <div className={`bg-gradient-to-r ${api.color} p-3 rounded-lg mb-3`}>
                    <Code className="h-6 w-6 text-white" />
                  </div>
                  <h6 className="text-white font-medium mb-2">{api.title}</h6>
                  <div className="space-y-1">
                    {api.endpoints.map((endpoint, endIndex) => (
                      <div key={endIndex} className="bg-gray-800/50 rounded p-1">
                        <code className="text-green-400 text-xs">{endpoint}</code>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const filteredDocs = documentation.map(doc => ({
    ...doc,
    sections: doc.sections.filter(section => 
      section.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      section.content.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })).filter(doc => doc.sections.length > 0);

  const activeDoc = documentation.find(doc => doc.id === activeSection);

  return (
    <div className="min-h-screen pt-24 pb-8 px-6 lg:pl-64">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center mb-6">
            <div className="bg-gradient-to-r from-blue-500 to-cyan-600 p-4 rounded-2xl mr-6">
              <FileText className="h-10 w-10 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold gradient-text mb-2">OpacusAI Documentation</h1>
              <p className="text-gray-400 text-lg">Complete guide to building with OpacusAI platform</p>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { icon: FileText, label: 'Guides', value: '25+', color: 'from-blue-500 to-cyan-600' },
              { icon: Code, label: 'Examples', value: '50+', color: 'from-green-500 to-emerald-600' },
              { icon: Users, label: 'Community', value: '12K+', color: 'from-purple-500 to-violet-600' },
              { icon: Star, label: 'Rating', value: '4.9', color: 'from-orange-500 to-red-600' }
            ].map((stat, index) => (
              <div key={index} className="glass-morphism rounded-xl p-4 text-center hover-glow">
                <div className={`bg-gradient-to-r ${stat.color} p-3 rounded-lg w-12 h-12 mx-auto mb-3 flex items-center justify-center`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
                <div className="text-xl font-bold text-white mb-1">{stat.value}</div>
                <div className="text-gray-400 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Search */}
          <div className="relative max-w-2xl mx-auto">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-6 w-6" />
            <input
              type="text"
              placeholder="Search documentation, guides, and examples..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-6 py-4 glass-morphism border border-white/20 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg"
            />
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Enhanced Sidebar Navigation */}
          <div className="lg:col-span-1">
            <div className="glass-morphism rounded-2xl p-6 sticky top-8">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                <Layers className="h-6 w-6 mr-2 text-blue-400" />
                Contents
              </h3>
              <nav className="space-y-2">
                {(searchTerm ? filteredDocs : documentation).map((doc) => (
                  <div key={doc.id}>
                    <button
                      onClick={() => {
                        setActiveSection(doc.id);
                        toggleSection(doc.id);
                      }}
                      className={`w-full flex items-center justify-between p-4 rounded-xl transition-all hover-glow ${
                        activeSection === doc.id
                          ? `bg-gradient-to-r ${doc.color} text-white shadow-lg`
                          : 'text-gray-400 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-center">
                        <doc.icon className="h-6 w-6 mr-3" />
                        <span className="font-semibold">{doc.title}</span>
                      </div>
                      {expandedSections.includes(doc.id) ? (
                        <ChevronDown className="h-5 w-5" />
                      ) : (
                        <ChevronRight className="h-5 w-5" />
                      )}
                    </button>
                    
                    {expandedSections.includes(doc.id) && (
                      <div className="ml-6 mt-3 space-y-2">
                        {doc.sections.map((section) => (
                          <button
                            key={section.id}
                            onClick={() => {
                              setActiveSection(doc.id);
                              document.getElementById(section.id)?.scrollIntoView({ behavior: 'smooth' });
                            }}
                            className="block w-full text-left p-3 text-sm text-gray-400 hover:text-white transition-colors rounded-lg hover:bg-white/5"
                          >
                            <div className="flex items-center">
                              <div className="w-2 h-2 bg-blue-400 rounded-full mr-3"></div>
                              {section.title}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </nav>

              {/* Quick Actions */}
              <div className="mt-8 pt-6 border-t border-white/10">
                <h4 className="text-white font-semibold mb-4">Quick Actions</h4>
                <div className="space-y-2">
                  <Link
                    to="/dashboard"
                    className="flex items-center p-3 bg-white/5 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <Zap className="h-4 w-4 text-blue-400 mr-2" />
                    <span className="text-gray-300 text-sm">Go to Dashboard</span>
                  </Link>
                  <Link
                    to="/digital-twin"
                    className="flex items-center p-3 bg-white/5 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <Brain className="h-4 w-4 text-purple-400 mr-2" />
                    <span className="text-gray-300 text-sm">Create Digital Twin</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced Main Content */}
          <div className="lg:col-span-3">
            {activeDoc && (
              <div className="space-y-8">
                {/* Section Header with Visual */}
                <div className="glass-morphism rounded-3xl p-8 hover-glow">
                  <div className="flex items-center mb-8">
                    <div className={`bg-gradient-to-r ${activeDoc.color} p-6 rounded-2xl mr-6 shadow-lg`}>
                      <activeDoc.icon className="h-10 w-10 text-white" />
                    </div>
                    <div>
                      <h2 className="text-4xl font-bold text-white mb-2">{activeDoc.title}</h2>
                      <p className="text-gray-400 text-lg">
                        {activeDoc.id === 'overview' && 'Learn about OpacusAI platform and its revolutionary capabilities'}
                        {activeDoc.id === 'getting-started' && 'Step-by-step guide to get started with OpacusAI in minutes'}
                        {activeDoc.id === 'digital-twin' && 'Create and manage your AI digital twin with advanced features'}
                        {activeDoc.id === 'marketplace' && 'Buy, sell, and trade ERC-7857 INFTs on the decentralized marketplace'}
                        {activeDoc.id === 'data-pools' && 'Collaborate and earn through community-driven data pools'}
                        {activeDoc.id === 'integrations' && 'Connect your platforms and sync data securely'}
                        {activeDoc.id === 'technical' && 'Technical documentation, API reference, and integration guides'}
                      </p>
                    </div>
                  </div>

                  {/* Progress Indicator */}
                  <div className="flex items-center justify-between bg-white/5 rounded-xl p-4">
                    <div className="flex items-center">
                      <CheckCircle className="h-5 w-5 text-green-400 mr-2" />
                      <span className="text-white font-medium">Documentation Status</span>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-green-400 text-sm">✓ Up to date</div>
                      <div className="text-gray-400 text-sm">Last updated: Jan 2024</div>
                    </div>
                  </div>
                </div>

                {/* Enhanced Sections */}
                {activeDoc.sections.map((section, index) => (
                  <div
                    key={section.id}
                    id={section.id}
                    className="glass-morphism rounded-3xl p-8 hover-glow"
                  >
                    <div className="flex items-center justify-between mb-8">
                      <div className="flex items-center">
                        <div className="bg-gradient-to-r from-purple-500 to-violet-600 p-3 rounded-xl mr-4">
                          <span className="text-white font-bold text-lg">{index + 1}</span>
                        </div>
                        <h3 className="text-3xl font-bold text-white">{section.title}</h3>
                      </div>
                      <button
                        onClick={() => copyToClipboard(window.location.href + '#' + section.id)}
                        className="text-gray-400 hover:text-white transition-colors p-2 rounded-lg hover:bg-white/10"
                      >
                        <Copy className="h-5 w-5" />
                      </button>
                    </div>

                    {/* Visual Component */}
                    {section.visual && renderVisual(section.visual)}
                    
                    {/* Content */}
                    <div className="prose prose-invert max-w-none">
                      <div className="text-gray-300 leading-relaxed text-lg">
                        {section.content}
                      </div>
                    </div>

                    {/* Section-specific content */}
                    {section.id === 'what-is-opacus' && (
                      <div className="mt-8 grid md:grid-cols-2 gap-6">
                        <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-6">
                          <h4 className="text-blue-400 font-semibold mb-4">Platform Benefits</h4>
                          <ul className="space-y-2">
                            {[
                              'Own your digital identity',
                              'Monetize personal data securely',
                              'AI-powered insights and automation',
                              'Decentralized and privacy-first'
                            ].map((benefit, i) => (
                              <li key={i} className="flex items-center text-blue-300 text-sm">
                                <CheckCircle className="h-4 w-4 mr-2" />
                                {benefit}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="bg-purple-500/10 border border-purple-500/30 rounded-xl p-6">
                          <h4 className="text-purple-400 font-semibold mb-4">Use Cases</h4>
                          <ul className="space-y-2">
                            {[
                              'Personal AI assistants',
                              'Data monetization',
                              'Research collaboration',
                              'AI service marketplace'
                            ].map((useCase, i) => (
                              <li key={i} className="flex items-center text-purple-300 text-sm">
                                <Star className="h-4 w-4 mr-2" />
                                {useCase}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}

                    {section.id === 'smart-contracts' && (
                      <div className="mt-8 bg-gray-800/50 rounded-2xl p-6">
                        <h4 className="text-white font-semibold mb-4">Contract Interface</h4>
                        <pre className="bg-black/30 rounded-lg p-4 overflow-x-auto">
                          <code className="text-green-400 text-sm">
{`// ERC-7857 INFT Contract
contract OpacusINFT {
    function mint(
        address to,
        string calldata encryptedURI,
        bytes32 metadataHash,
        address royaltyReceiver,
        uint96 royaltyBps
    ) external returns (uint256);
    
    function transfer(
        address from,
        address to,
        uint256 tokenId,
        bytes calldata sealedKey,
        bytes calldata proof
    ) external;
    
    function clone(
        address to,
        uint256 tokenId,
        bytes calldata sealedKey,
        bytes calldata proof
    ) external returns (uint256 newTokenId);
}`}
                          </code>
                        </pre>
                      </div>
                    )}

                    {section.id === 'api-reference' && (
                      <div className="mt-8 space-y-6">
                        <div className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-xl p-6">
                          <h4 className="text-green-400 font-semibold mb-4">JavaScript SDK Example</h4>
                          <pre className="bg-black/30 rounded-lg p-4 overflow-x-auto">
                            <code className="text-green-400 text-sm">
{`// Initialize OpacusAI client
import { OpacusOGIntegration } from '@opacus/sdk';

const opacus = new OpacusOGIntegration(signer);

// Create UDID
const { udid } = await opacus.createUDIDForUser();

// Create INFT
const result = await opacus.createINFTForUser({
  twinType: 'PersonalAI',
  capabilities: ['chat', 'analysis'],
  trainingData: userData
});

console.log('INFT created:', result.tokenId);`}
                            </code>
                          </pre>
                        </div>
                      </div>
                    )}

                    {/* Navigation */}
                    <div className="flex justify-between items-center mt-8 pt-6 border-t border-white/10">
                      <div className="text-gray-400 text-sm">
                        Section {index + 1} of {activeDoc.sections.length}
                      </div>
                      <div className="flex space-x-3">
                        {index > 0 && (
                          <button
                            onClick={() => {
                              const prevSection = activeDoc.sections[index - 1];
                              document.getElementById(prevSection.id)?.scrollIntoView({ behavior: 'smooth' });
                            }}
                            className="glass-morphism hover:bg-white/20 text-white px-4 py-2 rounded-lg transition-all"
                          >
                            Previous
                          </button>
                        )}
                        {index < activeDoc.sections.length - 1 && (
                          <button
                            onClick={() => {
                              const nextSection = activeDoc.sections[index + 1];
                              document.getElementById(nextSection.id)?.scrollIntoView({ behavior: 'smooth' });
                            }}
                            className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-4 py-2 rounded-lg transition-all hover-glow"
                          >
                            Next
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* No Results */}
            {searchTerm && filteredDocs.length === 0 && (
              <div className="text-center py-16">
                <div className="glass-morphism rounded-2xl p-12">
                  <Search className="h-20 w-20 text-gray-400 mx-auto mb-6 opacity-50" />
                  <h3 className="text-2xl font-bold text-white mb-4">No results found</h3>
                  <p className="text-gray-400 mb-6">Try searching with different keywords or browse all sections.</p>
                  <button
                    onClick={() => setSearchTerm('')}
                    className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-6 py-3 rounded-xl font-medium transition-all hover-glow"
                  >
                    Clear Search
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Enhanced Quick Links */}
        <div className="mt-16 grid md:grid-cols-3 gap-8">
          <div className="glass-morphism rounded-3xl p-8 text-center hover-glow group">
            <div className="bg-gradient-to-r from-purple-500 to-violet-600 p-6 rounded-2xl w-20 h-20 mx-auto mb-6 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Brain className="h-10 w-10 text-white" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">Create Digital Twin</h3>
            <p className="text-gray-400 mb-6">
              Start building your AI-powered digital twin with our step-by-step guide
            </p>
            <Link
              to="/digital-twin"
              className="bg-gradient-to-r from-purple-500 to-violet-600 hover:from-purple-600 hover:to-violet-700 text-white px-6 py-3 rounded-xl font-medium transition-all hover-glow inline-flex items-center"
            >
              Get Started
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </div>

          <div className="glass-morphism rounded-3xl p-8 text-center hover-glow group">
            <div className="bg-gradient-to-r from-orange-500 to-red-600 p-6 rounded-2xl w-20 h-20 mx-auto mb-6 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Coins className="h-10 w-10 text-white" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">Explore Marketplace</h3>
            <p className="text-gray-400 mb-6">
              Discover and purchase premium ERC-7857 INFTs from the community
            </p>
            <Link
              to="/marketplace"
              className="bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white px-6 py-3 rounded-xl font-medium transition-all hover-glow inline-flex items-center"
            >
              Browse INFTs
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </div>

          <div className="glass-morphism rounded-3xl p-8 text-center hover-glow group">
            <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-6 rounded-2xl w-20 h-20 mx-auto mb-6 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Users className="h-10 w-10 text-white" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">Join Community</h3>
            <p className="text-gray-400 mb-6">
              Connect with other users and contribute to collaborative data pools
            </p>
            <Link
              to="/data-pool"
              className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-6 py-3 rounded-xl font-medium transition-all hover-glow inline-flex items-center"
            >
              Start Contributing
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </div>
        </div>

        {/* Enhanced External Resources */}
        <div className="mt-16 glass-morphism rounded-3xl p-8">
          <div className="text-center mb-8">
            <h3 className="text-2xl font-bold text-white mb-4">External Resources & Community</h3>
            <p className="text-gray-400">Connect with the broader OpacusAI ecosystem</p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h4 className="text-white font-bold mb-6 flex items-center">
                <Globe className="h-5 w-5 mr-2 text-blue-400" />
                0G Labs Ecosystem
              </h4>
              <div className="space-y-4">
                {[
                  { name: '0G Labs Official Website', url: 'https://0g.ai', desc: 'Learn about 0G infrastructure' },
                  { name: '0G Chain Explorer', url: 'https://chainscan-galileo.0g.ai', desc: 'View transactions and contracts' },
                  { name: '0G Labs Documentation', url: 'https://docs.0g.ai', desc: 'Technical documentation' }
                ].map((resource, index) => (
                  <a
                    key={index}
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 rounded-xl transition-all hover-glow group"
                  >
                    <div>
                      <div className="text-white font-medium">{resource.name}</div>
                      <div className="text-gray-400 text-sm">{resource.desc}</div>
                    </div>
                    <ExternalLink className="h-5 w-5 text-gray-400 group-hover:text-white transition-colors" />
                  </a>
                ))}
              </div>
            </div>
            
            <div>
              <h4 className="text-white font-bold mb-6 flex items-center">
                <Users className="h-5 w-5 mr-2 text-green-400" />
                Community & Support
              </h4>
              <div className="space-y-4">
                {[
                  { name: 'Follow @OpacusAI on X', url: 'https://x.com/OpacusAI', desc: 'Latest updates and announcements' },
                  { name: 'GitHub Repository', url: 'https://github.com/opacus-ai', desc: 'Open source code and contributions' },
                  { name: 'FAQ Section', url: '/faq', desc: 'Frequently asked questions', internal: true }
                ].map((resource, index) => (
                  <Link
                    key={index}
                    to={resource.internal ? resource.url : '#'}
                    onClick={!resource.internal ? () => window.open(resource.url, '_blank') : undefined}
                    className="flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 rounded-xl transition-all hover-glow group"
                  >
                    <div>
                      <div className="text-white font-medium">{resource.name}</div>
                      <div className="text-gray-400 text-sm">{resource.desc}</div>
                    </div>
                    <ExternalLink className="h-5 w-5 text-gray-400 group-hover:text-white transition-colors" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Call to Action */}
        <div className="mt-16 text-center">
          <div className="glass-morphism rounded-3xl p-12 bg-gradient-to-r from-blue-500/10 to-purple-500/10">
            <h3 className="text-3xl font-bold text-white mb-4">Ready to Build with OpacusAI?</h3>
            <p className="text-gray-400 text-lg mb-8 max-w-2xl mx-auto">
              Join thousands of developers and users who are already building the future of data ownership
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/dashboard"
                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-8 py-4 rounded-xl font-semibold transition-all hover-glow inline-flex items-center text-lg"
              >
                Launch Platform
                <Zap className="h-5 w-5 ml-2" />
              </Link>
              <a
                href="https://github.com/opacus-ai"
                target="_blank"
                rel="noopener noreferrer"
                className="glass-morphism hover:bg-white/20 text-white px-8 py-4 rounded-xl font-semibold transition-all hover-glow inline-flex items-center text-lg"
              >
                View on GitHub
                <ExternalLink className="h-5 w-5 ml-2" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}