import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Wallet, 
  Link as LinkIcon, 
  Lock, 
  Brain, 
  Coins,
  ArrowRight,
  CheckCircle
} from 'lucide-react';

export default function Timeline() {
  const [visibleSteps, setVisibleSteps] = useState<number[]>([]);
  const timelineRef = useRef<HTMLDivElement>(null);

  const steps = [
    {
      number: 1,
      icon: Wallet,
      title: 'Connect & Create Key',
      description: 'Connect your wallet and create your Opacus Key on 0G Chain',
      detail: 'Secure on-chain identity with MetaMask integration',
      cta: 'Connect Wallet',
      to: '/udid',
      color: 'from-blue-500 to-cyan-600'
    },
    {
      number: 2,
      icon: LinkIcon,
      title: 'Link Accounts with Opacus Link',
      description: 'Connect your social media, e-commerce, and other platform accounts',
      detail: 'OAuth 2.0 secure integration with read-only permissions',
      cta: 'Link Accounts',
      to: '/integrations',
      color: 'from-green-500 to-emerald-600'
    },
    {
      number: 3,
      icon: Lock,
      title: 'Encrypt & Store',
      description: 'Data encrypted with AES-256 and stored on 0G Storage network',
      detail: 'Distributed storage with cryptographic integrity verification',
      cta: 'Encrypt Now',
      to: '/data-pool',
      color: 'from-purple-500 to-violet-600'
    },
    {
      number: 4,
      icon: Brain,
      title: 'Train & Create Opacus Echo',
      description: '0G Compute trains your AI digital twin and creates Shard metadata',
      detail: 'Advanced AI processing for personalized digital representation',
      cta: 'Create Echo',
      to: '/digital-twin',
      color: 'from-indigo-500 to-purple-600'
    },
    {
      number: 5,
      icon: Coins,
      title: 'Sell / License / Use',
      description: 'Monetize through marketplace, licensing, or AI-as-a-Service',
      detail: 'Multiple revenue streams with automatic royalty distribution',
      cta: 'Start Earning',
      to: '/marketplace',
      color: 'from-orange-500 to-red-600'
    }
  ];

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const stepIndex = parseInt(entry.target.getAttribute('data-step') || '0');
            setVisibleSteps(prev => [...new Set([...prev, stepIndex])]);
          }
        });
      },
      { threshold: 0.5 }
    );

    const stepElements = timelineRef.current?.querySelectorAll('[data-step]');
    stepElements?.forEach(el => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <div className="py-20 px-6 bg-surface/30">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-text mb-4">
            How It Works
          </h2>
          <p className="text-muted max-w-2xl mx-auto text-lg">
            Five simple steps to transform your data into valuable digital assets
          </p>
        </div>

        {/* Timeline */}
        <div ref={timelineRef} className="relative">
          {/* Connecting Line */}
          <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-primary-1 to-primary-2 transform -translate-y-1/2">
            <svg className="absolute inset-0 w-full h-full">
              <line
                x1="0"
                y1="50%"
                x2="100%"
                y2="50%"
                className="timeline-line"
                style={{ animationDelay: '0.5s' }}
              />
            </svg>
          </div>

          {/* Steps */}
          <div className="grid lg:grid-cols-5 gap-8">
            {steps.map((step, index) => (
              <div
                key={index}
                data-step={index}
                className={`timeline-step text-center ${
                  visibleSteps.includes(index) ? 'visible' : ''
                }`}
              >
                {/* Step Circle */}
                <div className="relative mb-6">
                  <div className={`w-16 h-16 mx-auto rounded-full bg-gradient-to-r ${step.color} flex items-center justify-center shadow-op-lg relative z-10`}>
                    <step.icon className="w-8 h-8 text-white" />
                  </div>
                  <div className="absolute inset-0 w-16 h-16 mx-auto rounded-full bg-gradient-to-r from-primary-1 to-primary-2 opacity-20 animate-ping"></div>
                  
                  {/* Step Number */}
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-surface border-2 border-primary-1 rounded-full flex items-center justify-center text-xs font-bold text-primary-1 z-20">
                    {step.number}
                  </div>
                </div>

                {/* Content */}
                <div className="glass-morphism rounded-xl p-6 h-full flex flex-col">
                  <h3 className="text-lg font-bold text-text mb-2">{step.title}</h3>
                  <p className="text-muted text-sm mb-3 flex-1">{step.description}</p>
                  <p className="text-text text-xs mb-4 opacity-70">{step.detail}</p>
                  
                  {/* Micro CTA */}
                  <Link
                    to={step.to}
                    className="inline-flex items-center text-primary-1 hover:text-primary-2 font-medium text-sm transition-colors group"
                  >
                    {step.cta}
                    <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-16">
          <div className="glass-morphism rounded-2xl p-8 max-w-2xl mx-auto">
            <h3 className="text-2xl font-bold text-text mb-4">Ready to get started?</h3>
            <p className="text-muted mb-6">
              Join thousands of users who are already monetizing their data with Opacus Cloud
            </p>
            <Link
              to="/dashboard"
              className="btn-primary inline-flex items-center text-lg px-8 py-4"
            >
              Launch App
              <ArrowRight className="ml-3 h-6 w-6" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}