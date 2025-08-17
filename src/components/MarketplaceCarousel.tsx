import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Eye, Star, Award, ArrowRight } from 'lucide-react';

export default function MarketplaceCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const featuredShards = [
    {
      id: 1,
      name: 'AI Assistant Alpha',
      description: 'Advanced personal AI assistant trained on productivity data',
      price: '45.5 OG',
      usdPrice: '$87.36',
      seller: '0x1234...5678',
      sellerRating: 4.8,
      category: 'Productivity',
      capabilities: ['Chat', 'Analysis', 'Scheduling'],
      views: 1247,
      verified: true,
      trending: true,
      image: 'https://images.pexels.com/photos/8386440/pexels-photo-8386440.jpeg?auto=compress&cs=tinysrgb&w=400'
    },
    {
      id: 2,
      name: 'Creative AI Companion',
      description: 'AI companion specialized in creative writing and content',
      price: '78.2 OG',
      usdPrice: '$150.07',
      seller: '0x5e6f...3w4x',
      sellerRating: 4.9,
      category: 'Creative',
      capabilities: ['Writing', 'Art', 'Content'],
      views: 892,
      verified: true,
      trending: false,
      image: 'https://images.pexels.com/photos/8386422/pexels-photo-8386422.jpeg?auto=compress&cs=tinysrgb&w=400'
    },
    {
      id: 3,
      name: 'Health Analytics Echo',
      description: 'Personalized health insights from fitness and wellness data',
      price: '32.8 OG',
      usdPrice: '$62.98',
      seller: '0x9abc...def0',
      sellerRating: 4.7,
      category: 'Health',
      capabilities: ['Analytics', 'Insights', 'Tracking'],
      views: 654,
      verified: true,
      trending: true,
      image: 'https://images.pexels.com/photos/8386434/pexels-photo-8386434.jpeg?auto=compress&cs=tinysrgb&w=400'
    }
  ];

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % featuredShards.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + featuredShards.length) % featuredShards.length);
  };

  return (
    <div className="py-20 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-text mb-4">
            Featured <span className="gradient-text">Opacus Shards</span>
          </h2>
          <p className="text-muted max-w-2xl mx-auto text-lg">
            Discover premium AI digital twins and data assets on Opacus Exchange
          </p>
        </div>

        {/* Carousel */}
        <div className="relative">
          <div className="overflow-hidden rounded-2xl">
            <div 
              className="flex transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${currentSlide * 100}%)` }}
            >
              {featuredShards.map((shard, index) => (
                <div key={shard.id} className="w-full flex-shrink-0">
                  <div className="glass-morphism rounded-2xl p-8 mx-4 group hover:scale-105 transition-transform">
                    <div className="grid lg:grid-cols-2 gap-8 items-center">
                      {/* Content */}
                      <div>
                        <div className="flex items-center mb-4">
                          {shard.trending && (
                            <div className="bg-orange-500/20 text-orange-400 px-2 py-1 rounded-full text-xs font-medium mr-2">
                              Trending
                            </div>
                          )}
                          <div className="bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded-full text-xs font-medium flex items-center">
                            <Award className="h-3 w-3 mr-1" />
                            Opacus Shard
                          </div>
                          {shard.verified && (
                            <div className="bg-green-500/20 text-green-400 px-2 py-1 rounded-full text-xs font-medium ml-2">
                              Verified
                            </div>
                          )}
                        </div>

                        <h3 className="text-2xl font-bold text-text mb-3">{shard.name}</h3>
                        <p className="text-muted mb-4 leading-relaxed">{shard.description}</p>

                        <div className="flex flex-wrap gap-2 mb-6">
                          {shard.capabilities.map((capability, capIndex) => (
                            <span
                              key={capIndex}
                              className="bg-purple-500/20 text-purple-400 px-3 py-1 rounded-lg text-sm"
                            >
                              {capability}
                            </span>
                          ))}
                        </div>

                        <div className="flex items-center justify-between mb-6">
                          <div>
                            <div className="text-2xl font-bold text-green-400">{shard.price}</div>
                            <div className="text-muted text-sm">≈ {shard.usdPrice}</div>
                          </div>
                          <div className="flex items-center">
                            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mr-2"></div>
                            <div>
                              <div className="text-text text-sm">{shard.seller}</div>
                              <div className="flex items-center">
                                <Star className="h-3 w-3 text-yellow-400 mr-1" />
                                <span className="text-yellow-400 text-xs">{shard.sellerRating}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-3">
                          <Link
                            to={`/agent/${shard.id}`}
                            className="btn-primary flex-1 text-center"
                          >
                            Buy Shard
                          </Link>
                          <button className="bg-surface hover:bg-primary-1/10 text-muted hover:text-text p-3 rounded-lg transition-colors border border-op">
                            <Eye className="h-5 w-5" />
                          </button>
                        </div>
                      </div>

                      {/* Visual */}
                      <div className="relative">
                        <div className="aspect-square rounded-xl overflow-hidden bg-gradient-to-br from-primary-1/20 to-primary-2/20 border border-op">
                          <img 
                            src={shard.image} 
                            alt={shard.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-surface/80 to-transparent"></div>
                          <div className="absolute bottom-4 left-4 right-4">
                            <div className="flex items-center justify-between text-white">
                              <span className="text-sm font-medium">{shard.category}</span>
                              <div className="flex items-center">
                                <Eye className="h-4 w-4 mr-1" />
                                <span className="text-sm">{shard.views}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-center gap-4 mt-8">
            <button
              onClick={prevSlide}
              className="bg-surface hover:bg-primary-1/10 text-muted hover:text-text p-3 rounded-full transition-colors border border-op"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            
            <div className="flex gap-2">
              {featuredShards.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  className={`w-2 h-2 rounded-full transition-all ${
                    index === currentSlide 
                      ? 'bg-primary-1 w-8' 
                      : 'bg-muted hover:bg-primary-1/50'
                  }`}
                />
              ))}
            </div>
            
            <button
              onClick={nextSlide}
              className="bg-surface hover:bg-primary-1/10 text-muted hover:text-text p-3 rounded-full transition-colors border border-op"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {/* CTA */}
          <div className="text-center mt-12">
            <Link
              to="/marketplace"
              className="btn-secondary inline-flex items-center text-lg px-8 py-4"
            >
              Go to Opacus Exchange
              <ArrowRight className="ml-3 h-6 w-6" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}