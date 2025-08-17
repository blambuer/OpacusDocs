import React from 'react';
import Hero from '../components/Hero';
import FeatureCards from '../components/FeatureCards';
import Timeline from '../components/Timeline';
import StatsRow from '../components/StatsRow';
import EchoPreview from '../components/EchoPreview';
import MarketplaceCarousel from '../components/MarketplaceCarousel';
import Footer from '../components/Footer';

export default function Landing() {
  return (
    <div className="min-h-screen">
      <Hero />
      <StatsRow />
      <FeatureCards />
      <Timeline />
      <EchoPreview />
      <MarketplaceCarousel />
      <Footer />
    </div>
  );
}