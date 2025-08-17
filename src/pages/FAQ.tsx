import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, ChevronDown, ChevronUp, Search, Brain, Shield, Coins, Database } from 'lucide-react';

export default function FAQ() {
  const [searchTerm, setSearchTerm] = useState('');
  const [openItems, setOpenItems] = useState<number[]>([0]); // First item open by default

  const faqCategories = [
    {
      title: 'Getting Started',
      icon: HelpCircle,
      color: 'from-blue-500 to-cyan-600',
      faqs: [
        {
          question: 'What is Opacus and how does it work?',
          answer: 'Opacus is an AI-powered digital twin and data monetization platform built on 0G Labs infrastructure. It creates intelligent digital representations of users by analyzing their personal data from various platforms, then allows them to monetize this data through secure marketplace transactions and collaborative data pools.'
        },
        {
          question: 'How do I get started with Opacus?',
          answer: 'To get started: 1) Connect your Web3 wallet (MetaMask recommended), 2) Create your Universal Decentralized Identity (UDID) on 0G Chain, 3) Connect your social media and other platform accounts, 4) Let our AI create your digital twin, 5) Start monetizing your data through our marketplace or data pools.'
        },
        {
          question: 'What platforms can I connect to Opacus?',
          answer: 'Currently, you can connect Instagram, TikTok, X (Twitter), Facebook, Amazon, Alibaba, Binance, KuCoin, Bybit, Fitbit, Apple Health, Google Fit, Google Maps, Uber, and various browser data sources. We\'re continuously adding new platform integrations.'
        },
        {
          question: 'Is Opacus free to use?',
          answer: 'Creating your UDID and basic platform usage is free. We charge small fees for marketplace transactions (5%) and data pool contributions (3%). All fees are transparently displayed and automatically deducted from transactions on 0G Chain.'
        }
      ]
    },
    {
      title: 'Digital Twin & AI',
      icon: Brain,
      color: 'from-purple-500 to-violet-600',
      faqs: [
        {
          question: 'What is a digital twin and how is mine created?',
          answer: 'Your digital twin is an AI-powered virtual representation trained on your personal data using 0G Compute. It understands your preferences, personality, and communication style. The AI analyzes patterns from your connected platforms to create a conversational agent that can represent you in various interactions.'
        },
        {
          question: 'How accurate is my digital twin?',
          answer: 'Digital twin accuracy depends on the quality and quantity of your connected data. With comprehensive data from multiple platforms, accuracy typically ranges from 85-95%. The AI continuously learns and improves as you interact with it and add more data sources.'
        },
        {
          question: 'Can I control what my digital twin says or does?',
          answer: 'Yes, you have full control over your digital twin. You can set conversation boundaries, approve or reject responses, and configure privacy settings. The twin operates within parameters you define and can be updated or modified at any time.'
        },
        {
          question: 'What can I do with my digital twin?',
          answer: 'Your digital twin can engage in conversations, provide personalized recommendations, represent you in automated interactions, participate in research studies, and generate insights about your behavior patterns. It can also be licensed to third parties for specific use cases with your consent.'
        }
      ]
    },
    {
      title: 'Data Security & Privacy',
      icon: Shield,
      color: 'from-green-500 to-emerald-600',
      faqs: [
        {
          question: 'How is my data protected on Opacus?',
          answer: 'Your data is protected with military-grade AES-256 encryption, stored on the decentralized 0G Storage network, and verified using zero-knowledge proofs. All data transmission uses end-to-end encryption, and you maintain complete control over access permissions.'
        },
        {
          question: 'Who can access my personal data?',
          answer: 'Only you control access to your data. Third parties can only access anonymized, aggregated data through time-limited access tokens that you explicitly approve. All access is logged on 0G Chain for transparency, and you can revoke permissions at any time.'
        },
        {
          question: 'What is zero-knowledge proof and how does it protect me?',
          answer: 'Zero-knowledge proofs allow verification of data validity without revealing the actual data content. This means buyers can verify your data quality and authenticity without seeing your personal information, providing maximum privacy protection during transactions.'
        },
        {
          question: 'Can I delete my data from Opacus?',
          answer: 'Yes, you have complete data deletion rights. You can delete specific datasets, entire platform connections, or your entire account. Deletion requests are processed immediately, and data is permanently removed from 0G Storage within 24 hours.'
        }
      ]
    },
    {
      title: 'Data Monetization',
      icon: Coins,
      color: 'from-orange-500 to-red-600',
      faqs: [
        {
          question: 'How much money can I earn from my data?',
          answer: 'Earnings vary based on data quality, uniqueness, and market demand. Users typically earn $50-500 per month, with premium datasets earning significantly more. Our AI-powered pricing optimization helps maximize your revenue potential based on real-time market analysis.'
        },
        {
          question: 'How does the data marketplace work?',
          answer: 'The marketplace allows you to tokenize your data as NFTs/SFTs on 0G Chain and rent access to buyers. Transactions are secure, time-limited, and automatically managed by smart contracts. Buyers pay in OG tokens, and you receive payments instantly upon transaction completion.'
        },
        {
          question: 'What are data pools and how do they work?',
          answer: 'Data pools are collaborative datasets where multiple users contribute similar data types for research or analysis. Contributors earn rewards based on data quality and pool performance. Pools are managed by smart contracts and use AI optimization for fair reward distribution.'
        },
        {
          question: 'How are data prices determined?',
          answer: 'Prices are determined by our AI-powered pricing engine that analyzes data quality, market demand, uniqueness, and current supply. The system continuously optimizes prices to maximize your earnings while maintaining competitive market rates.'
        }
      ]
    },
    {
      title: '0G Labs Integration',
      icon: Database,
      color: 'from-cyan-500 to-blue-600',
      faqs: [
        {
          question: 'What is 0G Labs and why does Opacus use it?',
          answer: '0G Labs provides the most advanced modular blockchain infrastructure with 0G Chain (2,500+ TPS), 0G Storage (infinite scalability), 0G Compute (AI processing), and 0G DA (data availability). This infrastructure enables Opacus to offer unmatched performance, security, and cost efficiency.'
        },
        {
          question: 'What are the benefits of 0G Chain integration?',
          answer: '0G Chain offers 2,500+ transactions per second, sub-second finality, ultra-low gas fees, and full EVM compatibility. This means faster transactions, lower costs, and seamless integration with existing Ethereum tools and wallets.'
        },
        {
          question: 'How does 0G Storage protect my data?',
          answer: '0G Storage provides decentralized, cryptographically verified storage that\'s 10-100x cheaper than traditional cloud storage. Your data is distributed across multiple nodes with cryptographic proofs ensuring integrity and availability while maintaining complete privacy.'
        },
        {
          question: 'What role does 0G Compute play in Opacus?',
          answer: '0G Compute powers the AI processing for digital twin creation, data quality analysis, pricing optimization, and reward distribution. It provides scalable, distributed computing power specifically optimized for AI and machine learning workloads.'
        }
      ]
    }
  ];

  const toggleItem = (categoryIndex: number, itemIndex: number) => {
    const globalIndex = categoryIndex * 1000 + itemIndex;
    setOpenItems(prev => 
      prev.includes(globalIndex) 
        ? prev.filter(i => i !== globalIndex)
        : [...prev, globalIndex]
    );
  };

  const filteredCategories = faqCategories.map(category => ({
    ...category,
    faqs: category.faqs.filter(faq => 
      faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })).filter(category => category.faqs.length > 0);

  return (
    <div className="min-h-screen pt-24 pb-8 px-6 lg:pl-64">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <div className="bg-gradient-to-r from-purple-500 to-violet-600 p-3 rounded-lg mr-4">
              <HelpCircle className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Frequently Asked Questions</h1>
              <p className="text-gray-400">Find answers to common questions about Opacus</p>
            </div>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Search FAQ..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 glass-morphism border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
        </div>

        {/* FAQ Categories */}
        <div className="space-y-8">
          {filteredCategories.map((category, categoryIndex) => (
            <div key={categoryIndex} className="glass-morphism rounded-2xl p-6">
              <div className="flex items-center mb-6">
                <div className={`bg-gradient-to-r ${category.color} p-3 rounded-lg mr-4`}>
                  <category.icon className="h-6 w-6 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-white">{category.title}</h2>
              </div>

              <div className="space-y-4">
                {category.faqs.map((faq, itemIndex) => {
                  const globalIndex = categoryIndex * 1000 + itemIndex;
                  const isOpen = openItems.includes(globalIndex);
                  
                  return (
                    <div key={itemIndex} className="border border-white/10 rounded-xl overflow-hidden">
                      <button
                        onClick={() => toggleItem(categoryIndex, itemIndex)}
                        className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-white/5 transition-colors"
                      >
                        <h3 className="text-white font-medium pr-4">{faq.question}</h3>
                        {isOpen ? (
                          <ChevronUp className="h-5 w-5 text-gray-400 flex-shrink-0" />
                        ) : (
                          <ChevronDown className="h-5 w-5 text-gray-400 flex-shrink-0" />
                        )}
                      </button>
                      {isOpen && (
                        <div className="px-6 pb-4">
                          <p className="text-gray-300 leading-relaxed">{faq.answer}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* No Results */}
        {filteredCategories.length === 0 && searchTerm && (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <HelpCircle className="h-16 w-16 mx-auto mb-4 opacity-50" />
              <h3 className="text-xl font-semibold mb-2">No results found</h3>
              <p>Try searching with different keywords or browse all categories above.</p>
            </div>
          </div>
        )}

        {/* Contact Support */}
        <div className="mt-12 glass-morphism rounded-2xl p-8 text-center">
          <h3 className="text-xl font-bold text-white mb-4">Still have questions?</h3>
          <p className="text-gray-300 mb-6">
            Can't find what you're looking for? Our support team is here to help.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="https://x.com/OpacusAI"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white px-6 py-3 rounded-xl font-medium transition-all hover-glow"
            >
              Contact on X (Twitter)
            </a>
            <Link
              to="/docs"
              className="glass-morphism hover:bg-white/20 text-white px-6 py-3 rounded-xl font-medium transition-all hover-glow"
            >
              View Documentation
            </Link>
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