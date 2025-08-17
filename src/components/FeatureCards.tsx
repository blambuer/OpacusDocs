import React from 'react';
import { Link } from 'react-router-dom';
import { Key, Database, Shield, Brain, ArrowRight } from 'lucide-react';

export default function FeatureCards() {
  const features = [
    {
      icon: Key,
      title: 'Opacus Key',
      description: 'Decentralized identity tied to your wallet.',
      detail: 'Create your unique identity on 0G Chain with full privacy protection and ownership rights.',
      color: 'icon-key',
      gradient: 'from-blue-500 to-cyan-600',
      to: '/udid',
      cta: 'Create Key',
      badge: 'Live'
    },
    {
      icon: Database,
      title: 'Opacus Vault',
      description: 'Encrypted data storage and collaboration.',
      detail: 'Securely store and manage your data with military-grade encryption on decentralized storage.',
      color: 'icon-vault',
      gradient: 'from-purple-500 to-violet-600',
      to: '/data-pool',
      cta: 'Open Vault',
      badge: 'Live'
    },
    {
      icon: Shield,
      title: 'Opacus Shard',
      description: 'Data tokenization as ERC-7857 INFTs.',
      detail: 'Transform your data into valuable NFTs with full ownership and monetization capabilities.',
      color: 'icon-shard',
      gradient: 'from-violet-500 to-purple-600',
      to: '/marketplace',
      cta: 'Create Shard',
      badge: 'Beta'
    },
    {
      icon: Brain,
      title: 'Opacus Echo',
      description: 'AI digital twin powered by your data.',
      detail: 'Build an intelligent digital representation that learns from your behavior and preferences.',
      color: 'icon-echo',
      gradient: 'from-cyan-500 to-blue-500',
      to: '/digital-twin',
      cta: 'Meet Echo',
      badge: 'Beta'
    }
  ];

  return (
    <div className="py-20 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-text mb-4">
            Core Features
          </h2>
          <p className="text-muted max-w-2xl mx-auto text-lg">
            Discover the power of decentralized data ownership and AI-driven monetization
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className="feature-card group cursor-pointer"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Badge */}
              <div className="flex justify-between items-start mb-4">
                <div className={`bg-gradient-to-r ${feature.gradient} p-3 rounded-xl feature-icon`}>
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  feature.badge === 'Live' 
                    ? 'bg-green-500/20 text-green-400' 
                    : 'bg-yellow-500/20 text-yellow-400'
                }`}>
                  {feature.badge}
                </span>
              </div>

              {/* Content */}
              <h3 className="text-xl font-bold text-text mb-2">{feature.title}</h3>
              <p className="text-muted text-sm mb-4">{feature.description}</p>
              <p className="text-text text-sm mb-6 opacity-80">{feature.detail}</p>

              {/* CTA */}
              <Link
                to={feature.to}
                className="inline-flex items-center text-primary-1 hover:text-primary-2 font-medium text-sm transition-colors group-hover:translate-x-1"
              >
                {feature.cta}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}